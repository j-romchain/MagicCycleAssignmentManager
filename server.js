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
  Menu.addItem("Save AssignmentHistory for Today Manually","saveRAs")
  Menu.addToUi();
}
/**
* @param {string} funcName
* @param  {...any} args
* @returns {string}
*/
function getJSON(funcName, ...args) {
  console.log("getJSON("+funcName+","+args.map(v=>JSON.stringify(v)).join(",")+")");
  // @ts-ignore
  return JSON.stringify(globalThis[funcName](...args));
}
/** @type {Map<string,GoogleAppsScript.Spreadsheet.Sheet | null>} */
let sheetsSaved = new Map();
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
/**
 * @param {Map<string,string>} config
 */
function saveMiscConfig(config) {
  console.log("saveMiscConfig()")
  const configSheet = getConfigSheet();
  let lr = configSheet.getDataRange().getLastRow()+config.size;
  configSheet.insertRows(Math.max(lr-configSheet.getMaxRows(),0));
  const rawMiscConfig = configSheet.getRangeList(["A3:B"+lr]).getRanges().shift();
  if (!rawMiscConfig) { throw new Error("Broken Config sheet!"); }
  const sheetKeys = rawMiscConfig.getRichTextValues().map(v=>v[0]?.getText());
  config.keys().forEach(key=>{
    let index = sheetKeys.findIndex(v=>v==key);
    if (index<0) {
      index = sheetKeys.findIndex(v=>v===undefined || v==="" || v===null);
    }
    if (index<0) {
      // this should only be possible if between getting lr and pulling the ranges something puts data in the space below lr, and there is more config then space remaining after their late additions.
      configSheet.appendRow([key,config.get(key)]);
    } else {
      rawMiscConfig.getCell(index,0).setValue(key);
      rawMiscConfig.getCell(index,1).setValue(config.get(key));
    }
  });
  SpreadsheetApp.flush();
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
/**
 * @param {Person[]} people
 */
function savePeople(people) {
  console.log("savePeople()")
  const peopleSheet = getPeopleSheet();
  const lr = peopleSheet.getDataRange().getLastRow();
  peopleSheet.insertRows(Math.max(people.length-peopleSheet.getMaxRows(),0));
  const aLLPeople = peopleSheet.getRangeList(["A3:B"+lr,"A3:B"+(people.length+2)]).getRanges();
  if (!aLLPeople || aLLPeople.length<2) { throw new Error("Broken People sheet!"); }
  aLLPeople[0].clearContent();
  const newData = people.map((person)=>{return [person.name,person.email];});
  aLLPeople[1].setValues(newData);
  SpreadsheetApp.flush();
}
/**
 * @param {Person[]} newPeople
 * @param {string[]} deletePeople
 */
function editPeople(newPeople,deletePeople) {
  console.log("editPeople()");
  const previousPeople = fetchPeople();
  /** @type {typeof previousPeople} */
  let replacementPeople = JSON.parse(JSON.stringify(previousPeople));
  deletePeople.forEach(del=>{
    replacementPeople.filter(v=>v.name!==del);
  });
  replacementPeople.push(...newPeople);
  savePeople(replacementPeople);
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
/**
 * @param {(Pickup|RawPickup)[]} pickups
 */
function savePickups(pickups) {
  console.log("savePickups()")
  const pickupSheet = getPickupsSheet();
  const lr = pickupSheet.getDataRange().getLastRow();
  const rawPsRanges = pickupSheet.getRangeList(["A3:J"+lr,"A3:J"+(pickups.length+2)]).getRanges();
  if (!rawPsRanges || rawPsRanges.length<2) { throw new Error("Broken Pickup sheet!"); }
  rawPsRanges[0].clearContent();
  const newData = pickups.map(p=>[
    p.name, p.address, p.notes,
    ...p.assignees.map(v=>(typeof v === 'string' ? v:v?.name)??undefined)
  ]);
  rawPsRanges[1].setValues(newData);
  SpreadsheetApp.flush();
}
/**
 * @param {(Pickup | RawPickup)[]} newPickups
 * @param {string[]} deletePickups
 */
function editPickups(newPickups,deletePickups) {
  console.log("editPickups()");
  const previousPickups = fetchPickups();
  /** @type {typeof previousPickups} */
  let replacementPickups = JSON.parse(JSON.stringify(previousPickups));
  deletePickups.forEach(del=>{
    replacementPickups.filter(v=>v.name!==del);
  });
  replacementPickups.push(...newPickups.map(
    ({name, address, notes, assignees})=>{
      return {name, address, notes, 
        assignees:/** @type {RawAssignees} */(assignees.map(v=>
          (typeof v === 'string' ? v:v?.name)??undefined))
      }
    }
  ));
  savePickups(replacementPickups);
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
/**
 * @param {(Delivery|RawDelivery)[]} deliveries
 */
function saveDeliveries(deliveries) {
  console.log("saveDeliveries()")
  const deliveriesheet = getDeliveriesSheet();
  const lr = deliveriesheet.getDataRange().getLastRow();
  const rawPsRanges = deliveriesheet.getRangeList(["A3:J"+lr,"A3:J"+(deliveries.length+2)]).getRanges();
  if (!rawPsRanges || rawPsRanges.length<2) { throw new Error("Broken Delivery sheet!"); }
  rawPsRanges[0].clearContent();
  const newData = deliveries.map(p=>[
    p.name, p.address, p.notes,
    ...p.assignees.map(v=>(typeof v === 'string' ? v:v?.name)??undefined)
  ]);
  rawPsRanges[1].setValues(newData);
  SpreadsheetApp.flush();
}
/**
 * @param {(Delivery | RawDelivery)[]} newDeliveries
 * @param {string[]} deleteDeliveries
 */
function editDeliveries(newDeliveries,deleteDeliveries) {
  console.log("editDeliveries()");
  const previousDeliveries = fetchDeliveries();
  /** @type {typeof previousDeliveries} */
  let replacementDeliveries = JSON.parse(JSON.stringify(previousDeliveries));
  deleteDeliveries.forEach(del=>{
    replacementDeliveries.filter(v=>v.name!==del);
  });
  replacementDeliveries.push(...newDeliveries.map(
    ({name, address, notes, assignees})=>{
      return {name, address, notes, 
        assignees:/** @type {RawAssignees} */(assignees.map(v=>
          (typeof v === 'string' ? v:v?.name)??undefined))
      }
    }
  ));
  saveDeliveries(replacementDeliveries);
}
function fetchRAs() {
  console.log("fetchRAs()")
  const assignmentSheet = getAssignmentsSheet();
  const lr = assignmentSheet.getDataRange().getLastRow();
  const RARanges = assignmentSheet.getRangeList(["A3:F"+Math.min(1000,lr),"B3:B"+Math.min(1000,lr)]).getRanges();
  if (!RARanges || RARanges.length < 2) { throw new Error("Bad Assignments sheet formatting!"); }
  console.log("assignments pulled, processing RAs...");
  const rawRAs = RARanges[0].getRichTextValues().map(v=>v.map(x=>x?.getText()));
  const filtFunc = (/** @type {any}*/_,/** @type {number} */i)=>rawRAs[i][0]==="true";
  const fdRAs = rawRAs.filter(filtFunc);
  const rawUpdRADs = RARanges[1].getValues();
  const fdUpdRADs = rawUpdRADs.filter(filtFunc);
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
function saveRAs() {
  console.log("saveRAs()")
  const assignmentSheet = getAssignmentsSheet();
  const now = new Date();
  const weekday = now.getDay();
  const pickups = fetchPickups();
  const deliveries = fetchDeliveries();
  /** @type {RawRecentAssignmentDay} */
  const assignments = {
    date:now,
    pickupAssignments: pickups.map(/** @type {(v:RawPickup)=>([string,string]|null)} */(v=>!!v.assignees[weekday] ? [v.name,v.assignees[weekday]]:null)).filter(v=>!!v),
    deliveryAssignments: deliveries.map(/** @type {(v:RawDelivery)=>([string,string]|null)} */(v=>!!v.assignees[weekday] ? [v.name,v.assignees[weekday]]:null)).filter(v=>!!v)
  };
  assignmentSheet.insertRowsAfter(2,1);
  assignmentSheet.getRange(3,1,1,6).setValues([
    [true,assignments.date,
    assignments.pickupAssignments.map(v=>v[0]).join(","),
    assignments.pickupAssignments.map(v=>v[1]).join(","),
    assignments.deliveryAssignments.map(v=>v[0]).join(","),
    assignments.deliveryAssignments.map(v=>v[1]).join(",")
  ]]);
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
 * @param {string[]} deletedPickups
 * @param {(RawPickup | Pickup)[]} addedPickups
 * @param {string[]} deletedDeliveries
 * @param {(RawDelivery | Delivery)[]} addedDeliveries
 * @param {CompiledAssignments} compiledAssignments
 */
function saveInfo(deletedPickups, addedPickups, deletedDeliveries, addedDeliveries, compiledAssignments) {
  console.log("saveInfo()");
  editPickups(addedPickups,deletedPickups);
  editDeliveries(addedDeliveries,deletedDeliveries);
  /** @type {ReturnType<fetchPickups>} */
  const assignmentsAppliedPickups = JSON.parse(JSON.stringify(fetchPickups()));
  compiledAssignments.pickups.forEach(([name,assignees])=>{
    const found = assignmentsAppliedPickups.find(v=>v.name===name);
    if (!found) {
      console.warn("Could not find pickup to set assignees for:'"+name+"',\nassignees:'["+assignees.join("\n")+"]'");
      return;
    }
    found.assignees = assignees;
  })
  savePickups(assignmentsAppliedPickups);
  /** @type {ReturnType<fetchDeliveries>} */
  const assignmentsAppliedDeliveries = JSON.parse(JSON.stringify(fetchDeliveries()));
  compiledAssignments.deliveries.forEach(([name,assignees])=>{
    const found = assignmentsAppliedDeliveries.find(v=>v.name===name);
    if (!found) {
      console.warn("Could not find delivery to set assignees for:'"+name+"',\nassignees:'["+assignees.join("\n")+"]'");
      return;
    }
    found.assignees = assignees;
  })
  saveDeliveries(assignmentsAppliedDeliveries);
  //TODO
}
/**
 * @param {boolean} email
 * @param {string[]} deletedPickups
 * @param {(RawPickup|Pickup)[]} addedPickups
 * @param {string[]} deletedDeliveries
 * @param {(RawDelivery|Delivery)[]} addedDeliveries
 * @param {CompiledAssignments} compiledAssignments
 */
function serverSave(email, deletedPickups, addedPickups, deletedDeliveries, addedDeliveries, compiledAssignments) {
  console.log("serverSave()");
  saveInfo(deletedPickups, addedPickups, deletedDeliveries, addedDeliveries, compiledAssignments);
  if (email) {sendMail();}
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
function clearAss() {
  const UI = SpreadsheetApp.getUi();
  const dayResp = UI.prompt(
    "Please type the day you would like to clear assignments for:\n"+
    "Valid Days: ALL, Sunday, Monday, Tuesday, Wednesday, Thursday, Friday, Saturday"
  )
  const day = dayResp.getResponseText();
  /** @type {Record<string, [string,string]>} */
  const resMap = {
    "ALL":["D","J"],
    "Sunday":["D","D"],
    "Monday":["E","E"],
    "Tuesday":["F","F"],
    "Wednesday":["G","G"],
    "Thursday":["H","H"],
    "Friday":["I","I"],
    "Saturday":["J","J"]
  }
  if (!resMap[day]) {
    UI.alert(day+" is not a valid day.\n This is case sensitive for safety.");
    clearAss()
    return;
  }
  if (day === "ALL") {
    const resp = UI.prompt("Are you sure you want to clear ALL current assignments?",GoogleAppsScript.Base.ButtonSet.YES_NO_CANCEL);
    if (resp.getSelectedButton()!==GoogleAppsScript.Base.Button.YES) {
      return;
    }
  }
  const rangeStart = resMap[day].join("3:");
  const pickupSheet = getPickupsSheet();
  const plr = pickupSheet.getDataRange().getLastRow();
  const rawPsRanges = pickupSheet.getRangeList([rangeStart+plr]).getRanges();
  rawPsRanges[0].clearContent();
  const deliverySheet = getDeliveriesSheet();
  const dlr = deliverySheet.getDataRange().getLastRow();
  const rawDsRanges = deliverySheet.getRangeList([rangeStart+dlr]).getRanges();
  rawDsRanges[0].clearContent();
  UI.alert(day+" Assignments cleared.");
}
function checkAss() {
  const people = fetchPeople();
  const peopleByName = new Map(people.map(v=>[v.name,v]));
  const [pickups,deliveries] = [fetchPickups(),fetchDeliveries()];
  const troubleMakerPs = /** @type {[number,RawPickup][]} */([]);
  const troubleMakerDs = /** @type {[number,RawDelivery][]} */([]);
  pickups.forEach(v=>
    v.assignees.map((x,i)=>{
      if (!x || x==="") {return;}
      if (!peopleByName.get(x)) {
        troubleMakerPs.push([i,v]);
      }
    })
  );
  deliveries.forEach(v=>
    v.assignees.map((x,i)=>{
      if (!x || x==="") {return;}
      if (!peopleByName.get(x)) {
        troubleMakerDs.push([i,v]);
      }
    })
  );
  const UI=SpreadsheetApp.getUi();
  UI.alert("Here are a list of invalid pickup assignments:\n"+troubleMakerPs.map(v=>v[1].name+" => "+v[1].assignees[v[0]]).join("\n"));
  const pickupClearResp = UI.prompt("Would you like me to unassign them?\n(the invalid pickup assignments)",GoogleAppsScript.Base.ButtonSet.YES_NO).getSelectedButton()===GoogleAppsScript.Base.Button.YES;
  UI.alert("Here are a list of invalid delivery assignments:\n"+troubleMakerDs.map(v=>v[1].name+" => "+v[1].assignees[v[0]]).join("\n"));
  const deliveryClearResp = UI.prompt("Would you like me to unassign them?\n(the invalid delivery assignments)",GoogleAppsScript.Base.ButtonSet.YES_NO).getSelectedButton()===GoogleAppsScript.Base.Button.YES;
  if (pickupClearResp) {
    troubleMakerPs.map(v=>v[1].assignees[v[0]]="");
    //since we added the object references to tmps we can just save it back.
    savePickups(pickups);
  }
  if (deliveryClearResp) {
    troubleMakerDs.map(v=>v[1].assignees[v[0]]="");
    //since we added the object references to tmds we can just save it back.
    saveDeliveries(deliveries);
  }
  UI.alert("All done!");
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