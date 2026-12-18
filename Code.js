// /** @type {import('GoogleAppsScript').Spreadsheet.SpreadsheetApp} */
const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const dayMS = 24*60*60*1000;
const timeOffsetMS = new Date().getTimezoneOffset()*60*1000;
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
function fetchInfo() {
  const gsheet = SpreadsheetApp.getActiveSpreadsheet();
  const configSheet = gsheet.getSheetByName("Config");
  if (!configSheet) { throw new Error("No Config sheet found!"); }
  const aLLPeople = configSheet.getRangeList(["A3:B"]).getRanges().shift()?.getRichTextValues().map(v=>v.map(x=>x?.getText()));
  if (!aLLPeople) { throw new Error("No people found in Config sheet!"); }
  const people = aLLPeople.filter(v=>v[0]!="").map(v=>{return{name:v[0],email:v[1]}});
  const rawPD = configSheet.getRangeList(["C3:AR"]).getRanges().shift()?.getRichTextValues().map(v=>v.map(x=>x?.getText()));
  if (!rawPD) { throw new Error("No pickups/deliveries found in Config sheet!"); }
  const pdsByWeekday = weekdays.map((dayName,dayNum)=>{
    const offset = 6*dayNum;
    const dayPickups = rawPD.map(row=>{
      const subsection = row.slice(offset,offset + 3);
      const [name, address, notes] = subsection;
      return {name, address, notes, dayName, dayNum};
    }).filter(v=>v.name !== "");
    const dayDeliveries = rawPD.map(row=>{
      const subsection = row.slice(offset + 3,offset + 6);
      const [name, address, notes] = subsection;
      return {name, address, notes, dayName, dayNum};
    }).filter(v=>v.name !== "");
    return {pickups:dayPickups, deliveries:dayDeliveries, dayName, dayNum};
  });
  const assignmentSheet = gsheet.getSheetByName("Assignments") ?? gsheet.insertSheet("Assignments");
  const rawAssignmentsRanges = assignmentSheet.getRangeList(["A3:E1000","B3:B1000","F3:Z1000"]).getRanges();
  if (!rawAssignmentsRanges || rawAssignmentsRanges.length < 3) { throw new Error("Bad Assignments sheet formatting!"); }
  const rawRecentAssignments = rawAssignmentsRanges[0].getRichTextValues().map(v=>v.map(x=>x?.getText()));
  const rawRecentAssignmentsDates = rawAssignmentsRanges[1].getValues().map(v=>v.map(parseSheetDate));
  const rawRecurringAssignments = rawAssignmentsRanges[2].getRichTextValues().map(v=>v.map(x=>x?.getText()));
  const recentAssignments = rawRecentAssignments.map((v,i)=>{return{name:v[0], date:rawRecentAssignmentsDates[i][0], pickups:v[2], deliveries:v[3], assignmentID:v[4]}}).filter(v=>v.name !== "");
  const recentAssignmentsByDate = recentAssignments.reduce(
    (acc,v)=>{
      const dayDate = new Date(Math.floor((v.date.getTime()-timeOffsetMS)/dayMS)*dayMS+timeOffsetMS); //truncate to day, offset by timezone so that it doesn't get shifted when working at 7-midnight
      const found = acc.findLast(x=>x[0].getTime() === dayDate.getTime());
      if (!found) {
        acc.push([dayDate, [v]]);
      } else {
        found[1].push(v);
      }
      return acc;
    },
    /** @type {[Date, typeof recentAssignments][]} */
    ([])
  );
  const recurringAssignments = weekdays.map((dayName,dayNum)=>{
    const offset = 3*dayNum;
    const assignments = rawRecurringAssignments.map(row=>{
      const subsection = row.slice(offset,offset + 3);
      const [name, pickups, deliveries] = subsection;
      return {name, pickups, deliveries, dayName, dayNum};
    }).filter(v=>v.name !== "");
    return {assignments, dayName, dayNum};
  });
  return {people, pdsByWeekday, recentAssignmentsByDate, recurringAssignments};
}
function makeAss() {
  const dowNum = new Date().getDay();
  const UI = SpreadsheetApp.getUi();
  UI.alert("Loading...");
  const info = fetchInfo();
  const {people,pdsByWeekday:pds,recentAssignmentsByDate:recent,recurringAssignments:current} = info;
  const initDataJSON = {people, pds, recent, current};
  const ready1 = UI.alert("Are you ready to make Assignments?",UI.ButtonSet.YES_NO); //\n(overwriting old ones)",UI.ButtonSet.YES_NO);
  if (ready1 !== UI.Button.YES) { return; }
  const rawJS = getAsHTML("site.js");
  const rawHTML = getAsHTML("site");
  const splitRegex = /((\/\*|\<\!\-\-)(gjs\-|(\!gjs)(\*\/|\-\-\>)))/g;
  const rawHTMLMatches = Array.from(rawHTML.matchAll(splitRegex));
  let processed = [];
  let remaining = rawHTML;
  let remainingOffset = 0;
  /**
   * @param {number} v 
   * @param {boolean} [pass] 
   */
  function skip(v,pass){
    pass && processed.push(remaining.slice(0,v)); 
    remaining = remaining.slice(v); 
    remainingOffset += v;
  };
  for (let i = 0;i<rawHTMLMatches.length;i++) {
    const v = rawHTMLMatches[i];
    const isCode = !(v[4] === "!gjs");
    const type = isCode ? "code":"template";
    const indent = v.index-remainingOffset;
    if (indent < 0) { throw new Error("Illegally nested gjs "+type+" block at:"+remaining.slice(0,100)); }
    skip(indent,true);//content
    skip(v[0].length);//header
    const endRX = isCode ? /\-gjs(\-\-\>|\*\/)/g:/(\<\!\-\-|\/\*)\/\!gjs(\-\-\>|\*\/)/g;
    const endMatch = remaining.match(endRX);
    if (!endMatch?.index) { throw new Error("Unmatched gjs "+type+" block at:"+remaining.slice(0,100)); }
    const subsection = remaining.slice(0,endMatch.index);//extract to end
    skip(endMatch.index+endMatch[0].length);//remove extraction and header
    if (!isCode) {//template just gets deleted, code gets replaced with executed output
      try {
        const res = eval("(()=>{return "+subsection+"})()");
        console.log("gjs code block result:",res);
        processed.push(res);
      } catch(e) {
        throw new Error("Error executing gjs code block at:"+subsection.slice(0,100)+"\n"+e);
      }
    }
  }
  const rebuiltHTML = processed.join("")+remaining;
  const dialog = HtmlService.createTemplate(rebuiltHTML).evaluate()
    .setTitle("Make Assignments")
    .setWidth(1200)
    .setHeight(800);
  UI.showModalDialog(dialog, "Make Assignments");

  // I envision a main area, sidebar, and top bar, and a few dropdowns/configs in the top left.
  // the sidebar holds recent weeks' assignments, ideally grouped by week, the top bar holds unnassigned pickups and deliveries, and...
  // the main area has a bunch of collapsable sections for the different people, which when expanded holds a list of pickups and a list of deliveries
  // drag and drop to move pickups and deliveries, and the area to the left with the previous assignments sorts them by week, with each week being a drop down, 
  // assignments should appear greyed/reded out, and if their pickups/deliveries do exist they may show an apply button with a warning before applying, all if they are "invalid"
  // assignments are "invalid" if associated pickups and deliveries are not all available in either the unsorted section or the person who it would assign to.
  // valid assignments should appear normal with an apply button that will... apply it. 
  // entire weeks with valid assignments should appear with a button to apply all contained assignments as well.
  // there should be buttons to add pickups/deliveries, and on each one to delete it, and deleting should require a confirmation.
  // when opened there should be a linked/embedded initial json passed from the gappscript containing all deliveries, all pickups, up to 7 weeks of previous assignments, and current assignments.
  // when the submit button is pressed it should pass back a json containing current assignments, deleted {deliveries, pickups}, new {deliveries, pickups}, and an exiting boolean
/*
  UI ARCHITECTURE & SPEC
  
  Layout:
  - Top-Left: Config dropdowns / filters.
  - Top Bar: Unassigned pickups & deliveries pool + "Add Pickup/Delivery" buttons.
  - Left Sidebar: Historical assignments (up to 7 weeks), grouped by week in collapsible dropdowns.
  - Main Area: Collapsible sections per person, each containing assigned Pickups and Deliveries lists.

  Interactions:
  - Drag-and-drop pickups/deliveries between the Top Bar and People sections.
  - Delete buttons on individual pickups/deliveries (requires confirmation prompt).
  - Sidebar Historical Assignments:
    * Valid (all items in Unassigned or target person's list): Normal styling + "Apply" button.
    * Conflict/Invalid (items assigned elsewhere or missing): Greyed/red styling. If items still exist elsewhere, allow "Apply" with a confirmation warning; otherwise disable.
    * Week Header: Includes an "Apply All" button for weeks with valid assignments.

  Data Contract (Apps Script <-> HTML):
  - On Load (embedded JSON): { pickups, deliveries, recentAssignments (up to 7 weeks), currentAssignments }
  - On Submit (returned JSON): { currentAssignments, deleted: { pickups, deliveries }, new: { pickups, deliveries }, exiting: boolean }
*/
}
/**
 * @param {string} filename 
 * @returns {string} contents
 */
function getAsHTML(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}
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