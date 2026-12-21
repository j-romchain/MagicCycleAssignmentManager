// @ts-check
/** @typedef {"Sunday"|"Monday"|"Tuesday"|"Wednesday"|"Thursday"|"Friday"|"Saturday"} Weekday */
/**
 * @typedef {Object} Person
 * @prop {string | undefined} name
 * @prop {string | undefined} email
 */
/**
 * @typedef {Object} Pickup
 * @prop {string | undefined} name
 * @prop {string | undefined} address
 * @prop {string | undefined} notes
 * @prop {Weekday} dayName
 * @prop {number} dayNum
 */
/**
 * @typedef {Object} Delivery
 * @prop {string | undefined} name
 * @prop {string | undefined} address
 * @prop {string | undefined} notes
 * @prop {Weekday} dayName
 * @prop {number} dayNum
 */
/**
 * @typedef {Object} WeekdayPDs
 * @prop {Pickup[]} pickups
 * @prop {Delivery[]} deliveries
 * @prop {Weekday} dayName
 * @prop {number} dayNum
 */
/** 
 * @typedef {Object} RecentAssignment
 * @prop {string | undefined} name
 * @prop {Date} date
 * @prop {string | undefined} pickups
 * @prop {string | undefined} deliveries
 * @prop {string | undefined} assignmentID
 */
/**
 * @typedef {Object} Assignment
 * @prop {string | undefined} name
 * @prop {string | undefined} pickups
 * @prop {string | undefined} deliveries
 * @prop {Weekday} dayName
 * @prop {number} dayNum
 */
/**
 * @typedef {Object} CurrentAssignment
 * @prop {Assignment[]} assignments
 * @prop {Weekday} dayName
 * @prop {number} dayNum
 */
/**
 * @typedef {Object} InitData
 * @prop {Person[]} people
 * @prop {WeekdayPDs[]} pdsByWeekday
 * @prop {[Date,RecentAssignment[]][]} recentAssignmentsByDate
 * @prop {CurrentAssignment[]} currentAssignments
 */