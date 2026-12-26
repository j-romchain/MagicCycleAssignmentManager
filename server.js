// @ts-check
// /** @import * as ts from "./types.js" */
// /** @type {import('GoogleAppsScript').Spreadsheet.SpreadsheetApp} */
/** @type {Weekday[]} */
const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const dayMS = 24*60*60*1000;
function onLoad() {
  const UI = SpreadsheetApp.getUi();
  const Menu = UI.createMenu("Manage Script");
  Menu.addItem("Make Assignments","makeAss");
  Menu.addItem("Clear Assignments","clearAss");
  Menu.addItem("Check Assignments","checkAss");
  Menu.addItem("Send Emails", "sendMail");
  Menu.addItem("Update Forms Manual", "updateForms");
  Menu.addToUi();
}
/**
* @param {string} funcName
* @param  {...any} args
* @returns {string}
*/
function getJSON(funcName, ...args) {
  // @ts-ignore
  return JSON.stringify(globalThis[funcName](...args));
}
/** @type {Map<string,GoogleAppsScript.Spreadsheet.Sheet | null>} */
let sheetsSaved;
function getSheet(/** @type {string} */name) {
  const gsheet = SpreadsheetApp.getActiveSpreadsheet();
  const ret = sheetsSaved.get(name) ?? gsheet.getSheetByName(name);
  if (!ret) throw new Error("No "+name+" sheet found!");
  return ret;
}
const getConfigSheet = ()=>{return getSheet("Config")};
const getAssignmentsSheet = ()=>{return getSheet("Assignments")};
/** 
 * @returns {ServerData}
 */
function fetchInfo() {
  console.log("fetchInfo()");
  function fetchMiscConfig() {
    console.log("fetchMiscConfig()")
    const configSheet = getConfigSheet();
    const cslr = configSheet.getDataRange().getLastRow();
    const rawMiscConfig = configSheet.getRangeList(["A3:A"+cslr]).getRanges().shift()?.getRichTextValues().map(v=>v.map(x=>x?.getText()));
    if (!rawMiscConfig) { throw new Error("No miscConfig found in Config sheet!"); }
    console.log("miscConfig pulled, processing...");
    /** @type {Map<string,any>} */
    const miscConfig = new Map();
    rawMiscConfig.forEach(v=>{
      if ((v[0] !== undefined) && v[0] != "") {
        miscConfig.set(v[0], v[1]);
      }
    });
    return miscConfig;
  }
  function fetchPeople() {
    console.log("fetchPeople()")
    const configSheet = getConfigSheet();
    const cslr = configSheet.getDataRange().getLastRow();
    const aLLPeople = configSheet.getRangeList(["C3:D"+cslr]).getRanges().shift()?.getRichTextValues().map(v=>v.map(x=>x?.getText()));
    if (!aLLPeople) { throw new Error("No people found in Config sheet!"); }
    console.log("people Pulled, processing...");
    return aLLPeople.map(v=>{return /** @type {Person} */({name:v[0]??"",email:v[1]??""})}).filter(v=>v.name!="");
  }
  function fetchPickups() {
    console.log("fetchPickups()")
    const configSheet = getConfigSheet();
    const cslr = configSheet.getDataRange().getLastRow();
    const rawPsRanges = configSheet.getRangeList(["E3:G"+cslr,"H3:N"+cslr]).getRanges();
    const rawPsNoWDs = rawPsRanges.shift()?.getRichTextValues().map(v=>v.map(x=>x?.getText()));
    const rawPsWDs = rawPsRanges.shift()?.getValues().map(v=>v.map(x=>!!x));
    if (!rawPsNoWDs || !rawPsWDs) { throw new Error("No pickups found in Config sheet!"); }
    const rawPs = rawPsNoWDs?.map((v,i)=>rawPsWDs[i]!=undefined ? (/**@type {(string|boolean|undefined)[]}*/([])).concat(v).concat(rawPsWDs[i]):new Array(7).fill(false));
    if (!rawPs) { throw new Error("No pickups found in Config sheet!"); }
    console.log("pickups pulled, processing...");
    return rawPs.map(row=>{
      const [name, address, notes, S, M, T, W, H, F, Sat] = row;
      return /** @type {Pickup} */({name, address, notes, days:[S,M,T,W,H,F,Sat]});
    }).filter(v=>v.name !== "");
  }
  function fetchDeliveries() {
    console.log("fetchDeliveries()")
    const configSheet = getConfigSheet();
    const cslr = configSheet.getDataRange().getLastRow();
    const rawDsRanges = configSheet.getRangeList(["O3:Q"+cslr,"R3:X"+cslr]).getRanges();
    const rawDsNoWDs = rawDsRanges.shift()?.getRichTextValues().map(v=>v.map(x=>x?.getText()));
    const rawDsWDs = rawDsRanges.shift()?.getValues().map(v=>v.map(x=>!!x));
    if (!rawDsNoWDs || !rawDsWDs) { throw new Error("No deliveries found in Config sheet!"); }
    const rawDs = rawDsNoWDs?.map((v,i)=>rawDsWDs[i]!=undefined ? (/**@type {(string|boolean|undefined)[]}*/([])).concat(v).concat(rawDsWDs[i]):new Array(7).fill(false));
    if (!rawDs) { throw new Error("No deliveries found in Config sheet!"); }
    console.log("deliveries pulled, processing...");
    return rawDs.map(row=>{
      const [name, address, notes, S, M, T, W, H, F, Sat] = row;
      return /** @type {Delivery} */({name, address, notes, days:[S,M,T,W,H,F,Sat]});
    }).filter(v=>v.name !== "");
  }
  function fetchRAs() {
    console.log("fetchRAs()")
    const assignmentSheet = getAssignmentsSheet();
    const aslr = assignmentSheet.getDataRange().getLastRow();
    const RARanges = assignmentSheet.getRangeList(["A3:E"+Math.min(people.length*20,1000,aslr),"B3:B"+Math.min(people.length*20,1000,aslr),"F3:Z"+Math.min(people.length,aslr)]).getRanges();
    if (!RARanges || RARanges.length < 2) { throw new Error("Bad Assignments sheet formatting!"); }
    console.log("assignments pulled, processing RAs...");
    const rawRAs = RARanges[0].getRichTextValues().map(v=>v.map(x=>x?.getText()));
    const fdRAs = rawRAs.filter(v=>v[0]!="");//update for dates as well if changed
    const rawUpdRADs = RARanges[1].getValues();
    const fdUpdRADs = rawUpdRADs.filter((v,i)=>rawRAs[i][0]!="");//update for normal as well if changed
    const fdRADs = fdUpdRADs.map(v=>v.map(parseSheetDate));
    
    return fdRAs.map((v,i)=>{
      return /** @type {RecentAssignment} */({
        name:v[0]??"", 
        date:fdRADs[i][0], 
        pickups:(v[2]?.split(",")??[])
          .map(x=>pickups.find(z=>z.name===x)??"ERRORFINDINGPICKUPFORASSIGNMENT"), 
        deliveries:(v[3]?.split(",")??[])
          .map(x=>deliveries.find(z=>z.name===x)??"ERRORFINDINGDELIVERYFORASSIGNMENT"), 
        assignmentID:v[4]??"Rand:"+Math.random()
      });
    }).filter(v=>v.name!="");
  }
  function fetchCAs() {
    console.log("fetchCAs()")
    const assignmentSheet = getAssignmentsSheet();
    const aslr = assignmentSheet.getDataRange().getLastRow();
    const CARange = assignmentSheet.getRangeList(["F3:Z"+Math.min(people.length,aslr)]).getRanges();
    if (!CARange || CARange.length < 1) { throw new Error("Bad Assignments sheet formatting!"); }
    const rawCAs = CARange[0].getRichTextValues().map(v=>v.map(x=>x?.getText())).filter(v=>v[0]!="");
    /** @type {CurrentAssignmentDay[]} */
    return weekdays.map((dayName,dayNum)=>{
      const offset = 3*dayNum;
      const assignments = rawCAs.map(row=>{
        const subsection = row.slice(offset,offset + 3);
        const [name, aPickups, aDeliveries] = subsection;
        return /** @type {Assignment} */({
          name:name ?? "", 
          pickups:(aPickups?.split(",")??[])
            .map(x=>pickups.find(z=>z.name===x)??"ERRORFINDINGDELIVERYFORASSIGNMENT"), 
          deliveries:(aDeliveries?.split(",")??[])
            .map(x=>deliveries.find(z=>z.name===x)??"ERRORFINDINGDELIVERYFORASSIGNMENT"), 
          dayName, 
          dayNum
        });
      }).filter(v=>v.name !== "");
      return {assignments, dayName, dayNum};
    });
  }
  const miscConfig = fetchMiscConfig();
  const people = fetchPeople();
  const pickups = fetchPickups();
  const deliveries = fetchDeliveries();
  const recentAssignments = fetchRAs();
  const currentAssignments = fetchCAs();
  console.log("fetchInfo() done")
  return {miscConfig, people, pickups, deliveries, recentAssignments, currentAssignments};
}
/**
 * @param {string} filename
 */
function importCSS(filename) {
  return "<style>\n"+importFile(filename)+"\n</style>\n"
}
/**
 * @param {string} filename
 */
function importJS(filename) {
  return "<script>\n"+importFile(filename)+"\n</script>\n"
}
/**
 * @param {string} filename
 * @returns {string} contents
 */
function importFile(filename) {
  console.log("importFile("+filename+")");
  return HtmlService.createTemplateFromFile(filename).getRawContent();
}
function makeAss() {
  console.log("makeAss()");
  const UI = SpreadsheetApp.getUi();
  const dialog = HtmlService.createTemplateFromFile("site").evaluate()
    .setTitle("Make Assignments")
    .setWidth(1200)
    .setHeight(800);
  UI.showModalDialog(dialog, "Make Assignments");
}
/**
 * TODO: Apply pickup/delivery diffs and current assignments, then optionally send emails.
 * @param {{
 *   deleted: {pickups: (Pickup|Delivery)[], deliveries: (Pickup|Delivery)[]},
 *   new: {pickups: (Pickup|Delivery)[], deliveries: (Pickup|Delivery)[]}
 * }} diff
 * @param {CurrentAssignmentDay[]} currentAssignments
 * @param {boolean} sendEmails
 */
function save(diff, currentAssignments, sendEmails) {}
/**
 * @param {{name:string, date:Date, pickups:string, deliveries:string, assignmentID:string}} assignment
 * @param {{name:string, address:string, notes:string, dayName:string, dayNum:number}[]} remainingPickups
 * @returns {boolean}
 */
function validateAssignment(assignment, remainingPickups) {
  SpreadsheetApp.getUi().alert(JSON.stringify(assignment)+JSON.stringify(remainingPickups));
  return assignment.pickups.split("; ").every(v=>
      remainingPickups.some(r=>
        r.name.toLowerCase().localeCompare(v.toLowerCase())===0
      )
    );
}
function clearAss() {
  //todo
}
function checkAss() {
  //todo

}
function sendMail() {
  //todo

}
function updateForms() {
  //todo

}
/**
 * @param {string | undefined} S
 * @param {string | undefined} M
 * @param {string | undefined} T
 * @param {string | undefined} W
 * @param {string | undefined} H
 * @param {string | undefined} F
 * @param {string | undefined} Sat
 * @returns {WeekBools}
 */
function parseWeekdayFlags(S,M,T,W,H,F,Sat) {
  const parse = (/** @type {string | undefined} */ value) => {
    if (value === undefined) return false;
    const normalized = value.trim().toLowerCase();
    return normalized === "true" || normalized === "x" || normalized === "yes" ||
      normalized === "y" || normalized === "1" || normalized === "✓";
  };
  return [parse(S),parse(M),parse(T),parse(W),parse(H),parse(F),parse(Sat)];
}
/**
 * @param {Date|number|string} v
 * @returns {Date}
 */
function parseSheetDate(v) {
  if (v instanceof Date && isFinite(v.getDate())) {
    return v;
  } else if (typeof v === "number") {
    if (v > 1e12) { // unix ms ts
      return new Date(v);
    } else if (v > 1e8) { // unix s ts
      return new Date(v*1000);
    } else { // only hope is that its sheets day counter (since Dec. 30 1899) (convert to ms, and add the offset)
      return new Date(Date.UTC(1899,11,30)+(v*dayMS));
    }
  } else if (typeof v === "string" && isFinite(new Date(v).getDate())) {//date(v) parses simple strings, fails on bad formatting.
    return new Date(v);
  } else {
    return new Date();
  }
}