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
const getPeopleSheet = ()=>{return getSheet("People")};
const getPickupsSheet = ()=>{return getSheet("Pickups")};
const getDeliveriesSheet = ()=>{return getSheet("Deliveries")};
const getAssignmentsSheet = ()=>{return getSheet("AssignmentHistory")};
function fetchMiscConfig() {
  console.log("fetchMiscConfig()")
  const configSheet = getConfigSheet();
  const lr = configSheet.getDataRange().getLastRow();
  const rawMiscConfig = configSheet.getRangeList(["A3:B"+lr]).getRanges().shift()?.getRichTextValues().map(v=>v.map(x=>x?.getText()));
  if (!rawMiscConfig) { throw new Error("No miscConfig found in Config sheet!"); }
  console.log("miscConfig pulled, processing...");
  const filtered = rawMiscConfig.filter(v=>(v[0] !== undefined) && v[0] != "");
  return {keys:filtered.map(v=>v[0]??""),values:filtered.map(v=>v[1]??"")};
}
function fetchPeople() {
  console.log("fetchPeople()")
  const peopleSheet = getPeopleSheet();
  const lr = peopleSheet.getDataRange().getLastRow();
  const aLLPeople = peopleSheet.getRangeList(["A3:B"+lr]).getRanges().shift()?.getRichTextValues().map(v=>v.map(x=>x?.getText()));
  if (!aLLPeople) { throw new Error("No people found in People sheet!"); }
  console.log("people Pulled, processing...");
  return aLLPeople.map(v=>{return /** @type {Person} */({name:v[0]??"",email:v[1]??""})}).filter(v=>v.name!="");
}
function fetchPickups() {
  console.log("fetchPickups()")
  const pickupSheet = getPickupsSheet();
  const lr = pickupSheet.getDataRange().getLastRow();
  const rawPsRanges = pickupSheet.getRangeList(["A3:J"+lr]).getRanges();
  const rawPs = rawPsRanges[0].getRichTextValues().map(v=>v.map(x=>x?.getText()));
  if (!rawPs) { throw new Error("No pickups found in Pickup sheet!"); }
  console.log("pickups pulled, processing...");
  return rawPs.map(row=>{
    const [name, address, notes, S, M, T, W, H, F, Sat] = row.map(v=>v??"");
    return /** @type {RawPickup} */({name, address, notes, assignees:[S,M,T,W,H,F,Sat]});
  }).filter(v=>v.name !== "");
}
function fetchDeliveries() {
  console.log("fetchDeliveries()")
  const deliverySheet = getDeliveriesSheet();
  const lr = deliverySheet.getDataRange().getLastRow();
  const rawPsRanges = deliverySheet.getRangeList(["A3:J"+lr]).getRanges();
  const rawPs = rawPsRanges[0].getRichTextValues().map(v=>v.map(x=>x?.getText()));
  if (!rawPs) { throw new Error("No deliveries found in Delivery sheet!"); }
  console.log("deliveries pulled, processing...");
  return rawPs.map(row=>{
    const [name, address, notes, S, M, T, W, H, F, Sat] = row.map(v=>v??"");
    return /** @type {RawDelivery} */({name, address, notes, assignees:[S,M,T,W,H,F,Sat]});
  }).filter(v=>v.name !== "");
}
function fetchRAs() {
  console.log("fetchRAs()")
  const assignmentSheet = getAssignmentsSheet();
  const lr = assignmentSheet.getDataRange().getLastRow();
  const RARanges = assignmentSheet.getRangeList(["A3:F"+Math.min(1000,lr),"B3:B"+Math.min(1000,lr)]).getRanges();
  if (!RARanges || RARanges.length < 2) { throw new Error("Bad Assignments sheet formatting!"); }
  console.log("assignments pulled, processing RAs...");
  const rawRAs = RARanges[0].getRichTextValues().map(v=>v.map(x=>x?.getText()));
  const fdRAs = rawRAs.filter(v=>v[0]==="true");//update for dates as well if changed
  const rawUpdRADs = RARanges[1].getValues();
  const fdUpdRADs = rawUpdRADs.filter((v,i)=>rawRAs[i][0]==="true");//update for normal as well if changed
  const fdRADs = fdUpdRADs.map(v=>v.map(parseSheetDate));
  
  return fdRAs.map((row,i)=>{//v[0] is true for data /\
    const date = fdRADs[i][0];
    const pickups = row[3]?.split(",")??[];
    const pickupAssignees = row[4]?.split(",")??[];
    const deliveries = row[5]?.split(",")??[];
    const deliveryAssignees = row[6]?.split(",")??[];
    return /** @type {RawRecentAssignmentDay} */({ 
      pickupAssignments:pickups.slice(0,Math.min(pickupAssignees.length,pickups.length))
        .map((v,i)=>[v,pickupAssignees[i]]).filter(v=>v[0]!==""&&v[1]!==""),
      deliveryAssignments:deliveries.slice(0,Math.min(deliveryAssignees.length,pickups.length))
        .map((v,i)=>[v,deliveryAssignees[i]]).filter(v=>v[0]!==""&&v[1]!==""),
      date
    });
  }).filter(v=>v.pickupAssignments.length>0 || v.deliveryAssignments.length>0);
}
/** 
 * @returns {RawServerData}
 */
function fetchInfo() {
  console.log("fetchInfo()");
  const miscConfig = fetchMiscConfig();
  const people = fetchPeople();
  const pickups = fetchPickups();
  const deliveries = fetchDeliveries();
  const recentAssignments = fetchRAs();
  console.log("fetchInfo() done")
  return {miscConfigKeys:miscConfig.keys, miscConfigValues:miscConfig.values, people, pickups, deliveries, recentAssignments};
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
 * @param {[]} currentAssignments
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