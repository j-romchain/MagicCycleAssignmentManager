// @ts-check
/** @typedef {"Sunday"|"Monday"|"Tuesday"|"Wednesday"|"Thursday"|"Friday"|"Saturday"} Weekday */
/** @typedef {[boolean,boolean,boolean,boolean,boolean,boolean,boolean]} WeekBools */
/**
 * @typedef {Object} Person
 * @prop {string} name
 * @prop {string} email
 */
/**
 * @typedef {Object} Pickup
 * @prop {string} name
 * @prop {string} address
 * @prop {string} notes
 * @prop {WeekBools} days
 */
/**
 * @typedef {Object} Delivery
 * @prop {string} name
 * @prop {string} address
 * @prop {string} notes
 * @prop {WeekBools} days
 */
/** 
 * @typedef {Object} RecentAssignment
 * @prop {string} name
 * @prop {Date} date
 * @prop {(Pickup|"ERRORFINDINGPICKUPFORASSIGNMENT")[]} pickups
 * @prop {(Delivery|"ERRORFINDINGDELIVERYFORASSIGNMENT")[]} deliveries
 * @prop {string} assignmentID
 */
/**
 * @typedef {Object} Assignment
 * @prop {string} name
 * @prop {Pickup[]} pickups
 * @prop {Delivery[]} deliveries
 * @prop {Weekday} dayName
 * @prop {number} dayNum
 */
/**
 * @typedef {Object} CurrentAssignmentDay
 * @prop {Assignment[]} assignments
 * @prop {Weekday} dayName
 * @prop {number} dayNum
 */
/**
 * @typedef {Object} ServerData
 * @prop {Map<string,any>} miscConfig
 * @prop {Person[]} people
 * @prop {Pickup[]} pickups
 * @prop {Delivery[]} deliveries
 * @prop {RecentAssignment[]} recentAssignments
 * @prop {CurrentAssignmentDay[]} currentAssignments
 */