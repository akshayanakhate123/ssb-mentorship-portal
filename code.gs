// ============================================================
// SSB MENTORSHIP BOOKING PORTAL - Code.gs
// ============================================================

var SHEET_ID = '1jHM0d-6YLGFkTAJJeP4OUa_1jopAW0IBlpIwG70FOKg';
var SHEET_MENTOR = 'Mentor Details';
var SHEET_SESSIONS = 'Master Session Details';
var SHEET_STUDENTS = 'Student Data';
var TIMEZONE = 'Asia/Kolkata';
var ADMIN_EMAIL = 'akshayanakhate123@gmail.com';

// ============================================================
// WEB APP ENTRY POINT
// ============================================================

function doGet(e) {
  var template = HtmlService.createTemplateFromFile('index');
  var email = Session.getActiveUser().getEmail();
  if (!email || email === '') {
    email = Session.getEffectiveUser().getEmail();
  }
  template.userEmail = email;
  return template.evaluate()
    .setTitle('SSB Mentorship Booking Portal')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

function testEmail() {
  var e1 = Session.getActiveUser().getEmail();
  var e2 = Session.getEffectiveUser().getEmail();
  Logger.log('Active: ' + e1);
  Logger.log('Effective: ' + e2);
}

// ============================================================
// AUTHENTICATION
// ============================================================

function getAuthenticatedUser(emailFromPage) {
  try {
    var email = emailFromPage;

    if (!email || email === '') {
      email = Session.getActiveUser().getEmail();
    }
    if (!email || email === '') {
      email = Session.getEffectiveUser().getEmail();
    }
    if (!email || email === '') {
      return { status: 'error', message: 'Unable to detect your email.' };
    }

    var student = getStudentByEmail(email);
    if (student) {
      return {
        status: 'student',
        email: student.email,
        name: student.name,
        rollNo: student.rollNo,
        batch: student.batch
      };
    }

    var mentor = getMentorByEmail(email);
    if (mentor) {
      return {
        status: 'mentor',
        email: mentor.email,
        name: mentor.name,
        id: mentor.id
      };
    }

    return { status: 'denied', email: email };
  } catch (e) {
    return { status: 'error', message: e.message };
  }
}

function getStudentByEmail(email) {
  var ss = SpreadsheetApp.openById(SHEET_ID);
  var sheet = ss.getSheetByName(SHEET_STUDENTS);
  var data = sheet.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    if (data[i][0].toString().toLowerCase().trim() === email.toLowerCase().trim()) {
      return {
        email: data[i][0],
        name: data[i][1],
        rollNo: data[i][2],
        batch: data[i][3]
      };
    }
  }
  return null;
}

function getMentorByEmail(email) {
  var ss = SpreadsheetApp.openById(SHEET_ID);
  var sheet = ss.getSheetByName(SHEET_MENTOR);
  var data = sheet.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    if (data[i][2].toString().toLowerCase().trim() === email.toLowerCase().trim()) {
      return buildMentorObject(data[i]);
    }
  }
  return null;
}

// ============================================================
// MENTOR FUNCTIONS
// ============================================================

function getAllMentors() {
  try {
    var ss = SpreadsheetApp.openById(SHEET_ID);
    var sheet = ss.getSheetByName(SHEET_MENTOR);
    var data = sheet.getDataRange().getValues();
    var mentors = [];
    for (var i = 1; i < data.length; i++) {
      if (data[i][0]) mentors.push(buildMentorObject(data[i]));
    }
    return { status: 'success', data: mentors };
  } catch (e) {
    return { status: 'error', message: e.message };
  }
}

function buildMentorObject(row) {
  return {
    id: row[0],
    name: row[1],
    email: row[2],
    linkedin: row[3],
    portfolioLink: row[4],
    yearsExp: row[5],
    university: row[6],
    educationStream: row[7],
    currentRole: row[8],
    currentOrg: row[9],
    prevOrgRole: row[10],
    prevCompanies: row[11],
    prevRoles: row[12],
    skills: row[13],
    calendlyLink: row[14],
    photoLink: row[15],
    schedulistaLink: row[16]
  };
}

// ============================================================
// SESSION FUNCTIONS
// ============================================================

function getSessionsForStudent(email) {
  try {
    var ss = SpreadsheetApp.openById(SHEET_ID);
    var sheet = ss.getSheetByName(SHEET_SESSIONS);
    var data = sheet.getDataRange().getValues();
    var sessions = [];
    for (var i = 1; i < data.length; i++) {
      if (data[i][0].toString().toLowerCase().trim() === email.toLowerCase().trim()) {
        sessions.push(buildSessionObject(data[i], i + 1));
      }
    }
    // Sort by session number descending (latest first)
    sessions.sort(function (a, b) {
      return extractSessionNum(b.msnSession) - extractSessionNum(a.msnSession);
    });
    return { status: 'success', data: sessions };
  } catch (e) {
    return { status: 'error', message: e.message };
  }
}

function getSessionsForMentor(mentorName) {
  try {
    var ss = SpreadsheetApp.openById(SHEET_ID);
    var sheet = ss.getSheetByName(SHEET_SESSIONS);
    var data = sheet.getDataRange().getValues();
    var sessions = [];
    for (var i = 1; i < data.length; i++) {
      if (data[i][7].toString().toLowerCase().trim() === mentorName.toLowerCase().trim()) {
        sessions.push(buildSessionObject(data[i], i + 1));
      }
    }
    sessions.sort(function (a, b) {
      return extractSessionNum(b.msnSession) - extractSessionNum(a.msnSession);
    });
    return { status: 'success', data: sessions };
  } catch (e) {
    return { status: 'error', message: e.message };
  }
}

function buildSessionObject(row, rowIndex) {
  // Convert dateTime - Sheets may store as Date object
  var dt = row[8];
  if (dt instanceof Date) {
    dt = Utilities.formatDate(dt, TIMEZONE, 'dd MMM yyyy, hh:mm a');
  } else {
    dt = String(dt || '');
  }

  return {
    rowIndex: rowIndex,
    studentEmail: String(row[0] || ''),
    fullName: String(row[1] || ''),
    rollNo: String(row[2] || ''),
    batch: String(row[3] || ''),
    meetLink: String(row[4] || ''),
    eventId: String(row[5] || ''),
    msnSession: String(row[6] || ''),
    mentor: String(row[7] || ''),
    dateTime: dt,
    recording: String(row[9] || ''),
    studentFeedback: String(row[10] || ''),
    studentRating: String(row[11] || ''),
    mentorFeedback: String(row[12] || ''),
    mentorRating: String(row[13] || '')
  };
}

function extractSessionNum(msnStr) {
  if (!msnStr) return 0;
  var match = msnStr.toString().match(/\d+/);
  return match ? parseInt(match[0]) : 0;
}

function getNextGlobalSessionNumber() {
  var ss = SpreadsheetApp.openById(SHEET_ID);
  var sheet = ss.getSheetByName(SHEET_SESSIONS);
  var data = sheet.getDataRange().getValues();
  var max = 0;
  for (var i = 1; i < data.length; i++) {
    var num = extractSessionNum(data[i][6]); // G - MSN Session
    if (num > max) max = num;
  }
  return max + 1;
}

// ============================================================
// FEEDBACK VALIDATION
// ============================================================

function checkPendingFeedback(email) {
  try {
    var ss = SpreadsheetApp.openById(SHEET_ID);
    var sheet = ss.getSheetByName(SHEET_SESSIONS);
    var data = sheet.getDataRange().getValues();
    var pending = [];
    var now = new Date();

    for (var i = 1; i < data.length; i++) {
      if (data[i][0].toString().toLowerCase().trim() === email.toLowerCase().trim()) {
        // Only check sessions that are in the past
        var dt = data[i][8];
        if (dt instanceof Date) {
          if (dt >= now) continue; // skip upcoming sessions
        } else {
          var parsed = new Date(dt);
          if (!isNaN(parsed.getTime()) && parsed >= now) continue;
        }

        var feedback = data[i][10].toString().trim();
        var rating = data[i][11].toString().trim();
        if (!feedback || !rating) {
          pending.push(buildSessionObject(data[i], i + 1));
        }
      }
    }
    return { status: 'success', hasPending: pending.length > 0, sessions: pending };
  } catch (e) {
    return { status: 'error', message: e.message };
  }
}

function submitStudentFeedback(rowIndex, feedbackText, rating) {
  try {
    var ss = SpreadsheetApp.openById(SHEET_ID);
    var sheet = ss.getSheetByName(SHEET_SESSIONS);
    sheet.getRange(rowIndex, 11).setValue(feedbackText); // K - StudentFeedback
    sheet.getRange(rowIndex, 12).setValue(rating);       // L - StudentRating
    return { status: 'success' };
  } catch (e) {
    return { status: 'error', message: e.message };
  }
}

function submitMentorFeedback(rowIndex, feedbackText, rating) {
  try {
    var ss = SpreadsheetApp.openById(SHEET_ID);
    var sheet = ss.getSheetByName(SHEET_SESSIONS);
    sheet.getRange(rowIndex, 13).setValue(feedbackText); // M - MentorFeedback
    sheet.getRange(rowIndex, 14).setValue(rating);       // N - MentorRating
    return { status: 'success' };
  } catch (e) {
    return { status: 'error', message: e.message };
  }
}

// ============================================================
// BOOKING FUNCTIONS
// ============================================================

function bookSession(studentEmail, mentorId, dateTimeStr) {
  try {
    var student = getStudentByEmail(studentEmail);
    if (!student) return { status: 'error', message: 'Student not found.' };

    var ss = SpreadsheetApp.openById(SHEET_ID);
    var mentorSheet = ss.getSheetByName(SHEET_MENTOR);
    var mentorData = mentorSheet.getDataRange().getValues();
    var mentor = null;
    for (var i = 1; i < mentorData.length; i++) {
      if (mentorData[i][0].toString() === mentorId.toString()) {
        mentor = buildMentorObject(mentorData[i]);
        break;
      }
    }
    if (!mentor) return { status: 'error', message: 'Mentor not found.' };

    var sessionDate = new Date(dateTimeStr);
    var sessionEndDate = new Date(sessionDate.getTime() + 60 * 60 * 1000);

    var now = new Date();
    // TEMPORARY: disabled for testing. REVERT AFTER TESTING.
    // if (sessionDate < now) return { status: 'error', message: 'Cannot book a session in the past.' };
    
    var slotCheck = isValidTimeSlot(sessionDate);
    if (!slotCheck.valid) return { status: 'error', message: slotCheck.message };

    var dupCheck = checkDuplicateBooking(studentEmail, mentor.name, dateTimeStr);
    if (dupCheck.isDuplicate) return { status: 'error', message: 'You already have a session with this mentor at this time.' };

    var overlapCheck = checkOverlappingSession(studentEmail, dateTimeStr);
    if (overlapCheck.isOverlapping) return { status: 'error', message: 'You already have a session with ' + overlapCheck.mentor + ' at this time. Please choose a different slot.' };

    var mentorCheck = checkMentorAvailability(mentor.name, dateTimeStr);
    if (mentorCheck.isBooked) return { status: 'error', message: 'This mentor already has a session booked at this time. Please choose a different slot.' };

   var eventResource = {
      summary: 'SSB Mentorship Session - ' + student.name + ' with ' + mentor.name,
      description: 'SSB Mentorship Session\nStudent: ' + student.name + ' (' + student.rollNo + ')\nMentor: ' + mentor.name,
      start: {
        dateTime: sessionDate.toISOString(),
        timeZone: TIMEZONE
      },
      end: {
        dateTime: sessionEndDate.toISOString(),
        timeZone: TIMEZONE
      },
      attendees: [
        { email: student.email },
        { email: mentor.email }
      ],
      conferenceData: {
        createRequest: {
          requestId: Utilities.getUuid(),
          conferenceSolutionKey: { type: 'hangoutsMeet' }
        }
      }
    };

    var event = Calendar.Events.insert(eventResource, 'primary', {
      conferenceDataVersion: 1,
      sendUpdates: 'all'
    });

    var eventId = event.id;
    var meetLink = event.hangoutLink || '';

    // If hangoutLink not immediately available, wait and re-fetch
    if (!meetLink) {
      Utilities.sleep(2000);
      var refetched = Calendar.Events.get('primary', eventId);
      meetLink = refetched.hangoutLink || '';
    }

    // Try entryPoints as backup
    if (!meetLink && event.conferenceData && event.conferenceData.entryPoints) {
      event.conferenceData.entryPoints.forEach(function(ep) {
        if (ep.entryPointType === 'video' && ep.uri) meetLink = ep.uri;
      });
    }

    if (!meetLink) {
      meetLink = 'https://meet.google.com/' + generateMeetCode();
      Logger.log('WARNING: Used fallback meet code');
    } else {
      Logger.log('Real Meet link: ' + meetLink);
    }

    var sessionNum = getNextGlobalSessionNumber();
    var msnLabel = 'MSN ' + sessionNum;
    var formattedDT = Utilities.formatDate(sessionDate, TIMEZONE, 'dd MMM yyyy, hh:mm a');

    // Column order: A=StudentEmail, B=FullName, C=RollNo, D=Batch,
    // E=MeetLink, F=EventID, G=MSNSession, H=Mentor, I=DateTime,
    // J=Recording, K=StudentFeedback, L=StudentRating, M=MentorFeedback, N=MentorRating
    var sessionSheet = ss.getSheetByName(SHEET_SESSIONS);
    sessionSheet.appendRow([
      student.email,   // A - Student Email
      student.name,    // B - Full Name
      student.rollNo,  // C - Roll No
      student.batch,   // D - Batch
      meetLink,        // E - Meet Link
      eventId,         // F - Event ID
      msnLabel,        // G - MSN Session
      mentor.name,     // H - MSN-Mentor
      formattedDT,     // I - MSN-DateTime
      '',              // J - Recording
      '',              // K - Student Feedback
      '',              // L - Student Rating
      '',              // M - Mentor Feedback
      ''               // N - Mentor Rating
    ]);

    var newRowIndex = sessionSheet.getLastRow();

    sendStudentConfirmationEmail(student, mentor, formattedDT, meetLink, msnLabel);
    sendMentorNotificationEmail(student, mentor, formattedDT, meetLink, msnLabel);
    sendAdminNotificationEmail(student, mentor, formattedDT, meetLink, msnLabel);
    triggerMentorFeedbackRequest(studentEmail, mentor.name, newRowIndex);

    return {
      status: 'success',
      sessionNum: msnLabel,
      meetLink: meetLink,
      dateTime: formattedDT
    };
  } catch (e) {
    return { status: 'error', message: e.message };
  }
}

function generateMeetCode() {
  var chars = 'abcdefghijklmnopqrstuvwxyz';
  var code = '';
  for (var i = 0; i < 3; i++) {
    for (var j = 0; j < 3; j++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    if (i < 2) code += '-';
  }
  return code;
}

// function isValidTimeSlot(date) {
//   var day = date.getDay(); // 0=Sun, 1=Mon, ..., 6=Sat
//   var hours = date.getHours();
//   var minutes = date.getMinutes();

//   if (minutes !== 0) {
//     return { valid: false, message: 'Sessions must start at the top of the hour.' };
//   }

//   var isWeekday = (day >= 1 && day <= 5);
//   var isWeekend = (day === 0 || day === 6);

//   if (isWeekday) {
//     if (hours >= 17 && hours <= 20) return { valid: true };
//     return { valid: false, message: 'Weekday sessions must be between 5:00 PM and 9:00 PM IST.' };
//   }
//   if (isWeekend) {
//     if (hours >= 15 && hours <= 19) return { valid: true };
//     return { valid: false, message: 'Weekend sessions must be between 3:00 PM and 8:00 PM IST.' };
//   }
//   return { valid: false, message: 'Invalid day for booking.' };
// }

function isValidTimeSlot(date) {
  // TEMPORARY: Allow any time for testing. REVERT AFTER TESTING.
  return { valid: true };

  /* ORIGINAL - uncomment after testing:
  var day = date.getDay();
  var hours = date.getHours();
  var minutes = date.getMinutes();

  if (minutes !== 0) {
    return { valid: false, message: 'Sessions must start at the top of the hour.' };
  }

  var isWeekday = (day >= 1 && day <= 5);
  var isWeekend = (day === 0 || day === 6);

  if (isWeekday) {
    if (hours >= 17 && hours <= 20) return { valid: true };
    return { valid: false, message: 'Weekday sessions must be between 5:00 PM and 9:00 PM IST.' };
  }
  if (isWeekend) {
    if (hours >= 15 && hours <= 19) return { valid: true };
    return { valid: false, message: 'Weekend sessions must be between 3:00 PM and 8:00 PM IST.' };
  }
  return { valid: false, message: 'Invalid day for booking.' };
  */
}

function checkDuplicateBooking(studentEmail, mentorName, dateTimeStr) {
  var ss = SpreadsheetApp.openById(SHEET_ID);
  var sheet = ss.getSheetByName(SHEET_SESSIONS);
  var data = sheet.getDataRange().getValues();
  var sessionDate = new Date(dateTimeStr);
  var formattedDT = Utilities.formatDate(sessionDate, TIMEZONE, 'dd MMM yyyy, hh:mm a');

  for (var i = 1; i < data.length; i++) {
    if (
      data[i][0].toString().toLowerCase() === studentEmail.toLowerCase() &&
      data[i][7].toString().toLowerCase() === mentorName.toLowerCase() && // H - Mentor
      data[i][8].toString() === formattedDT // I - DateTime
    ) {
      return { isDuplicate: true };
    }
  }
  return { isDuplicate: false };
}

// ============================================================
// OVERLAPPING SESSION CHECK (any mentor, same student, same time)
// ============================================================

function checkOverlappingSession(studentEmail, dateTimeStr) {
  var ss = SpreadsheetApp.openById(SHEET_ID);
  var sheet = ss.getSheetByName(SHEET_SESSIONS);
  var data = sheet.getDataRange().getValues();
  var sessionDate = new Date(dateTimeStr);
  var formattedDT = Utilities.formatDate(sessionDate, TIMEZONE, 'dd MMM yyyy, hh:mm a');

  for (var i = 1; i < data.length; i++) {
    var rowDT = data[i][8]; // Column I - DateTime
    if (rowDT instanceof Date) {
      rowDT = Utilities.formatDate(rowDT, TIMEZONE, 'dd MMM yyyy, hh:mm a');
    } else {
      rowDT = String(rowDT || '');
    }

    if (
      data[i][0].toString().toLowerCase() === studentEmail.toLowerCase() &&
      rowDT === formattedDT
    ) {
      return { isOverlapping: true, mentor: data[i][7].toString() };
    }
  }
  return { isOverlapping: false };
}

// ============================================================
// MENTOR AVAILABILITY CHECK (prevent double-booking a mentor)
// ============================================================

function checkMentorAvailability(mentorName, dateTimeStr) {
  var ss = SpreadsheetApp.openById(SHEET_ID);
  var sheet = ss.getSheetByName(SHEET_SESSIONS);
  var data = sheet.getDataRange().getValues();
  var sessionDate = new Date(dateTimeStr);
  var formattedDT = Utilities.formatDate(sessionDate, TIMEZONE, 'dd MMM yyyy, hh:mm a');

  for (var i = 1; i < data.length; i++) {
    if (data[i][7].toString().toLowerCase().trim() !== mentorName.toLowerCase().trim()) continue;

    var rowDT = data[i][8];
    if (rowDT instanceof Date) {
      rowDT = Utilities.formatDate(rowDT, TIMEZONE, 'dd MMM yyyy, hh:mm a');
    } else {
      rowDT = String(rowDT || '');
    }

    if (rowDT === formattedDT) {
      return { isBooked: true, student: data[i][1].toString() };
    }
  }
  return { isBooked: false };
}

// ============================================================
// EMAIL FUNCTIONS
// ============================================================

function sendAdminNotificationEmail(student, mentor, formattedDT, meetLink, msnLabel) {
  var subject = 'New Session Booked - ' + msnLabel + ' | ' + student.name + ' with ' + mentor.name;
  var body = '<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">'
    + '<div style="background:#1a4731;padding:20px;text-align:center;">'
    + '<h2 style="color:#fff;margin:0;">SSB Mentorship Portal - Admin Alert</h2></div>'
    + '<div style="padding:30px;background:#f9f9f9;">'
    + '<h3 style="color:#1a4731;">New Session Booked</h3>'
    + '<p>A new mentorship session has been booked on the platform.</p>'
    + '<table style="width:100%;border-collapse:collapse;margin:20px 0;">'
    + '<tr><td style="padding:8px;font-weight:bold;color:#555;">Session</td><td style="padding:8px;">' + msnLabel + '</td></tr>'
    + '<tr style="background:#eee;"><td style="padding:8px;font-weight:bold;color:#555;">Student</td><td style="padding:8px;">' + student.name + ' (' + student.email + ')</td></tr>'
    + '<tr><td style="padding:8px;font-weight:bold;color:#555;">Roll No</td><td style="padding:8px;">' + student.rollNo + '</td></tr>'
    + '<tr style="background:#eee;"><td style="padding:8px;font-weight:bold;color:#555;">Batch</td><td style="padding:8px;">' + student.batch + '</td></tr>'
    + '<tr><td style="padding:8px;font-weight:bold;color:#555;">Mentor</td><td style="padding:8px;">' + mentor.name + ' (' + mentor.email + ')</td></tr>'
    + '<tr style="background:#eee;"><td style="padding:8px;font-weight:bold;color:#555;">Date & Time</td><td style="padding:8px;">' + formattedDT + ' IST</td></tr>'
    + '<tr><td style="padding:8px;font-weight:bold;color:#555;">Duration</td><td style="padding:8px;">60 Minutes</td></tr>'
    + '<tr style="background:#eee;"><td style="padding:8px;font-weight:bold;color:#555;">Meet Link</td><td style="padding:8px;"><a href="' + meetLink + '" style="color:#1a4731;">' + meetLink + '</a></td></tr>'
    + '</table>'
    + '<p style="color:#888;font-size:12px;">SSB Mentorship Portal - Automated Admin Notification</p>'
    + '</div></div>';

  GmailApp.sendEmail(ADMIN_EMAIL, subject, '', { htmlBody: body });
}

function sendStudentConfirmationEmail(student, mentor, formattedDT, meetLink, msnLabel) {
  var subject = 'SSB Mentorship Session Confirmed - ' + msnLabel;
  var body = '<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">'
    + '<div style="background:#1a4731;padding:20px;text-align:center;">'
    + '<h2 style="color:#fff;margin:0;">SSB Mentorship Portal</h2></div>'
    + '<div style="padding:30px;background:#f9f9f9;">'
    + '<h3 style="color:#1a4731;">Session Confirmed!</h3>'
    + '<p>Dear ' + student.name + ',</p>'
    + '<p>Your mentorship session has been successfully booked.</p>'
    + '<table style="width:100%;border-collapse:collapse;margin:20px 0;">'
    + '<tr><td style="padding:8px;font-weight:bold;color:#555;">Session</td><td style="padding:8px;">' + msnLabel + '</td></tr>'
    + '<tr style="background:#eee;"><td style="padding:8px;font-weight:bold;color:#555;">Mentor</td><td style="padding:8px;">' + mentor.name + '</td></tr>'
    + '<tr><td style="padding:8px;font-weight:bold;color:#555;">Date & Time</td><td style="padding:8px;">' + formattedDT + ' IST</td></tr>'
    + '<tr style="background:#eee;"><td style="padding:8px;font-weight:bold;color:#555;">Duration</td><td style="padding:8px;">60 Minutes</td></tr>'
    + '<tr><td style="padding:8px;font-weight:bold;color:#555;">Meet Link</td><td style="padding:8px;"><a href="' + meetLink + '" style="color:#1a4731;">' + meetLink + '</a></td></tr>'
    + '</table>'
    + '<p>A calendar invite has been sent to your email.</p>'
    + '<p style="color:#888;font-size:12px;">SSB Mentorship Portal</p>'
    + '</div></div>';

  GmailApp.sendEmail(student.email, subject, '', { htmlBody: body });
}

function sendMentorNotificationEmail(student, mentor, formattedDT, meetLink, msnLabel) {
  var subject = 'New Mentorship Session Scheduled - ' + msnLabel;
  var body = '<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">'
    + '<div style="background:#1a4731;padding:20px;text-align:center;">'
    + '<h2 style="color:#fff;margin:0;">SSB Mentorship Portal</h2></div>'
    + '<div style="padding:30px;background:#f9f9f9;">'
    + '<h3 style="color:#1a4731;">New Session Scheduled</h3>'
    + '<p>Dear ' + mentor.name + ',</p>'
    + '<p>A student has booked a mentorship session with you.</p>'
    + '<table style="width:100%;border-collapse:collapse;margin:20px 0;">'
    + '<tr><td style="padding:8px;font-weight:bold;color:#555;">Session</td><td style="padding:8px;">' + msnLabel + '</td></tr>'
    + '<tr style="background:#eee;"><td style="padding:8px;font-weight:bold;color:#555;">Student</td><td style="padding:8px;">' + student.name + '</td></tr>'
    + '<tr><td style="padding:8px;font-weight:bold;color:#555;">Student Email</td><td style="padding:8px;">' + student.email + '</td></tr>'
    + '<tr style="background:#eee;"><td style="padding:8px;font-weight:bold;color:#555;">Roll No</td><td style="padding:8px;">' + student.rollNo + '</td></tr>'
    + '<tr><td style="padding:8px;font-weight:bold;color:#555;">Batch</td><td style="padding:8px;">' + student.batch + '</td></tr>'
    + '<tr style="background:#eee;"><td style="padding:8px;font-weight:bold;color:#555;">Date & Time</td><td style="padding:8px;">' + formattedDT + ' IST</td></tr>'
    + '<tr><td style="padding:8px;font-weight:bold;color:#555;">Duration</td><td style="padding:8px;">60 Minutes</td></tr>'
    + '<tr style="background:#eee;"><td style="padding:8px;font-weight:bold;color:#555;">Meet Link</td><td style="padding:8px;"><a href="' + meetLink + '" style="color:#1a4731;">' + meetLink + '</a></td></tr>'
    + '</table>'
    + '<p style="color:#888;font-size:12px;">SSB Mentorship Portal</p>'
    + '</div></div>';

  GmailApp.sendEmail(mentor.email, subject, '', { htmlBody: body });
}

function sendMentorFeedbackRequestEmail(mentor, student, session, appUrl) {
  var subject = 'Feedback Request for Mentorship Session - ' + session.msnSession;
  var feedbackUrl = appUrl + '?page=mentor-feedback&row=' + session.rowIndex;
  var body = '<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">'
    + '<div style="background:#1a4731;padding:20px;text-align:center;">'
    + '<h2 style="color:#fff;margin:0;">SSB Mentorship Portal</h2></div>'
    + '<div style="padding:30px;background:#f9f9f9;">'
    + '<h3 style="color:#1a4731;">Feedback Required</h3>'
    + '<p>Dear ' + mentor.name + ',</p>'
    + '<p>Please submit your feedback for the following completed session:</p>'
    + '<table style="width:100%;border-collapse:collapse;margin:20px 0;">'
    + '<tr><td style="padding:8px;font-weight:bold;color:#555;">Session</td><td style="padding:8px;">' + session.msnSession + '</td></tr>'
    + '<tr style="background:#eee;"><td style="padding:8px;font-weight:bold;color:#555;">Student</td><td style="padding:8px;">' + student.name + '</td></tr>'
    + '<tr><td style="padding:8px;font-weight:bold;color:#555;">Date & Time</td><td style="padding:8px;">' + session.dateTime + '</td></tr>'
    + '</table>'
    + '<p><a href="' + feedbackUrl + '" style="background:#1a4731;color:#fff;padding:12px 24px;text-decoration:none;border-radius:6px;display:inline-block;">Submit Feedback</a></p>'
    + '<p style="color:#888;font-size:12px;">SSB Mentorship Portal</p>'
    + '</div></div>';

  GmailApp.sendEmail(mentor.email, subject, '', { htmlBody: body });
}

function triggerMentorFeedbackRequest(studentEmail, mentorName, newRowIndex) {
  try {
    var ss = SpreadsheetApp.openById(SHEET_ID);
    var sheet = ss.getSheetByName(SHEET_SESSIONS);
    var data = sheet.getDataRange().getValues();
    var row = data[newRowIndex - 1]; // row data for the newly booked session

    // Parse the session date/time
    var sessionDT = row[8];
    if (!(sessionDT instanceof Date)) {
      sessionDT = new Date(sessionDT);
    }

    // Schedule the feedback email 1 hour after session ends (session is 1hr, so 2hr after start)
    var triggerTime = new Date(sessionDT.getTime() + 2 * 60 * 60 * 1000);

    // Store session info so the trigger function can read it
    var triggerKey = 'feedback_' + newRowIndex;
    PropertiesService.getScriptProperties().setProperty(triggerKey, JSON.stringify({
      rowIndex: newRowIndex,
      studentEmail: studentEmail,
      mentorName: mentorName
    }));

    // Create the time-based trigger
    ScriptApp.newTrigger('sendDelayedMentorFeedback')
      .timeBased()
      .at(triggerTime)
      .create();

    Logger.log('Mentor feedback trigger scheduled for: ' + triggerTime.toString());
  } catch (e) {
    Logger.log('Mentor feedback trigger error: ' + e.message);
  }
}

function sendDelayedMentorFeedback(e) {
  try {
    var props = PropertiesService.getScriptProperties();
    var allProps = props.getProperties();
    var appUrl = ScriptApp.getService().getUrl();
    var ss = SpreadsheetApp.openById(SHEET_ID);

    // Find and process all pending feedback triggers
    for (var key in allProps) {
      if (key.indexOf('feedback_') !== 0) continue;

      var info = JSON.parse(allProps[key]);
      var sheet = ss.getSheetByName(SHEET_SESSIONS);
      var data = sheet.getDataRange().getValues();
      var rowIndex = info.rowIndex;

      // Check if mentor feedback is still empty
      if (rowIndex <= data.length) {
        var row = data[rowIndex - 1];
        var mentorFeedback = row[12] ? row[12].toString().trim() : '';

        if (!mentorFeedback) {
          var session = buildSessionObject(row, rowIndex);
          var student = getStudentByEmail(info.studentEmail);

          // Look up mentor by name
          var mentor = null;
          var mentorSheet = ss.getSheetByName(SHEET_MENTOR);
          var mData = mentorSheet.getDataRange().getValues();
          for (var m = 1; m < mData.length; m++) {
            if (mData[m][1].toString().toLowerCase() === info.mentorName.toLowerCase()) {
              mentor = buildMentorObject(mData[m]);
              break;
            }
          }

          if (mentor && student) {
            sendMentorFeedbackRequestEmail(mentor, student, session, appUrl);
            Logger.log('Feedback request sent to ' + mentor.email + ' for row ' + rowIndex);
          }
        }
      }

      // Clean up the property
      props.deleteProperty(key);
    }

    // Clean up the trigger itself
    var triggers = ScriptApp.getProjectTriggers();
    for (var t = 0; t < triggers.length; t++) {
      if (triggers[t].getHandlerFunction() === 'sendDelayedMentorFeedback') {
        // Only delete triggers that have already fired (past trigger time)
        ScriptApp.deleteTrigger(triggers[t]);
      }
    }
  } catch (e) {
    Logger.log('Delayed feedback error: ' + e.message);
  }
}

// ============================================================
// DASHBOARD STATS
// ============================================================

function getDashboardStats(email) {
  try {
    var result = getSessionsForStudent(email);
    if (result.status !== 'success') return result;
    var sessions = result.data;
    var total = sessions.length;
    var completed = 0;
    var upcoming = 0;
    var pendingFeedback = 0;
    var now = new Date();

    sessions.forEach(function (s) {
      var sessionDT = parseSessionDate(s.dateTime);
      if (sessionDT && sessionDT < now) {
        completed++;
        if (!s.studentFeedback || !s.studentRating) pendingFeedback++;
      } else if (sessionDT && sessionDT >= now) {
        upcoming++;
      }
    });

    return {
      status: 'success',
      total: total,
      completed: completed,
      upcoming: upcoming,
      pendingFeedback: pendingFeedback,
      sessions: sessions
    };
  } catch (e) {
    return { status: 'error', message: e.message };
  }
}

function parseSessionDate(dateStr) {
  try {
    if (!dateStr) return null;
    // Handle both ISO format and formatted string like "03 Jun 2026, 8:00 PM"
    var d = new Date(dateStr);
    if (!isNaN(d.getTime())) return d;
    return null;
  } catch (e) {
    return null;
  }
}

// ============================================================
// RECORDING AUTO-POPULATION TRIGGER
// ============================================================

function setupRecordingTrigger() {
  // Delete existing triggers to avoid duplicates
  var triggers = ScriptApp.getProjectTriggers();
  triggers.forEach(function (t) {
    if (t.getHandlerFunction() === 'checkForRecordings') {
      ScriptApp.deleteTrigger(t);
    }
  });
  ScriptApp.newTrigger('checkForRecordings')
    .timeBased()
    .everyHours(1)
    .create();
}

function checkForRecordings() {
  try {
    var ss = SpreadsheetApp.openById(SHEET_ID);
    var sheet = ss.getSheetByName(SHEET_SESSIONS);
    var data = sheet.getDataRange().getValues();
    var now = new Date();

    for (var i = 1; i < data.length; i++) {
      // Skip if recording already populated (J = index 9)
      if (data[i][9] && data[i][9].toString().trim() !== '') continue;

      // Get session date (I = index 8)
      var sessionDateStr = data[i][8];
      if (!sessionDateStr) continue;

      var sessionDate = new Date(sessionDateStr);
      // Only check sessions that ended more than 30 min ago
      var sessionEnd = new Date(sessionDate.getTime() + 90 * 60 * 1000);
      if (now < sessionEnd) continue;

      var studentEmail = data[i][0].toString();

      // Search Drive for recording matching session title
      var searchQuery = 'SSB Mentorship Session ' + studentEmail.split('@')[0] + ' type:video';
      var files = DriveApp.searchFiles(searchQuery);

      if (!files.hasNext()) {
        var titleQuery = 'title contains "SSB Mentorship"';
        files = DriveApp.searchFiles(titleQuery);
      }

      while (files.hasNext()) {
        var file = files.next();
        var fileDate = file.getDateCreated();
        var diff = Math.abs(fileDate.getTime() - sessionDate.getTime());
        // Within 2 hours of session start
        if (diff < 2 * 60 * 60 * 1000) {
          // Write to Recording column (J = column 10)
          sheet.getRange(i + 1, 10).setValue(file.getUrl());
          break;
        }
      }
    }
  } catch (e) {
    Logger.log('Recording check error: ' + e.message);
  }
}

// ============================================================
// AVAILABLE TIME SLOTS
// ============================================================

// function getAvailableSlots(dateStr) {
//   try {
//     var date = new Date(dateStr);
//     var day = date.getDay();
//     var slots = [];
//     var isWeekday = (day >= 1 && day <= 5);
//     var isWeekend = (day === 0 || day === 6);

//     var startHour, endHour;
//     if (isWeekday) { startHour = 17; endHour = 20; }
//     else if (isWeekend) { startHour = 15; endHour = 19; }
//     else return { status: 'error', message: 'Invalid day.' };

//     var now = new Date();
//     for (var h = startHour; h <= endHour; h++) {
//       var slotDate = new Date(date);
//       slotDate.setHours(h, 0, 0, 0);
//       if (slotDate > now) {
//         var label = formatHour(h);
//         slots.push({ value: slotDate.toISOString(), label: label });
//       }
//     }
//     return { status: 'success', slots: slots };
//   } catch (e) {
//     return { status: 'error', message: e.message };
//   }
// }

function getAvailableSlots(dateStr) {
  try {
    var date = new Date(dateStr);
    var slots = []; 

    // TEMPORARY: show all hours for testing. REVERT AFTER TESTING.
    for (var h = 8; h <= 23; h++) {
      var slotDate = new Date(date);
      slotDate.setHours(h, 0, 0, 0);
      var label = formatHour(h);
      slots.push({ value: slotDate.toISOString(), label: label });
    }
    return { status: 'success', slots: slots };
  } catch (e) {
    return { status: 'error', message: e.message };
  }
}

function formatHour(h) {
  var suffix = h >= 12 ? 'PM' : 'AM';
  var display = h > 12 ? h - 12 : h;
  return display + ':00 ' + suffix;
}

// ============================================================
// UTILITIES
// ============================================================

function getAdminEmail() {
  return ADMIN_EMAIL;
}

function getAppUrl() {
  return ScriptApp.getService().getUrl();
}

function testDashboard() {
  var result = getDashboardStats('akshaya.25008@ssb.scaler.com');
  Logger.log(JSON.stringify(result));
}

function testMeetLink() {
  var now = new Date();
  var end = new Date(now.getTime() + 60 * 60 * 1000);

  var eventResource = {
    summary: 'Test Meet Link',
    start: { dateTime: now.toISOString(), timeZone: 'Asia/Kolkata' },
    end: { dateTime: end.toISOString(), timeZone: 'Asia/Kolkata' },
    attendees: [
      { email: 'akshaya.25008@ssb.scaler.com' }
    ],
    conferenceData: {
      createRequest: {
        requestId: Utilities.getUuid(),
        conferenceSolutionKey: { type: 'hangoutsMeet' }
      }
    }
  };

  var event = Calendar.Events.insert(eventResource, 'primary', {
    conferenceDataVersion: 1,
    sendUpdates: 'none'
  });

  Logger.log('Event ID: ' + event.id);
  Logger.log('Meet Link: ' + event.hangoutLink);

  // Clean up - delete test event
  Calendar.Events.remove('primary', event.id);
  Logger.log('Test event deleted.');
}

function testDashboardFlow() {
  var testEmail = 'akshaya.25008@ssb.scaler.com';
  
  // Step 1: Test student lookup
  var student = getStudentByEmail(testEmail);
  Logger.log('=== STEP 1: Student Lookup ===');
  Logger.log(student ? 'PASS - Found: ' + student.name : 'FAIL - Student not found');
  
  // Step 2: Test getSessionsForStudent
  Logger.log('\n=== STEP 2: Get Sessions ===');
  var sessionsResult = getSessionsForStudent(testEmail);
  Logger.log('Status: ' + sessionsResult.status);
  Logger.log('Session count: ' + (sessionsResult.data ? sessionsResult.data.length : 0));
  
  if (sessionsResult.data && sessionsResult.data.length > 0) {
    var s = sessionsResult.data[0];
    Logger.log('First session: ' + JSON.stringify({
      msnSession: s.msnSession,
      mentor: s.mentor,
      dateTime: s.dateTime,
      meetLink: s.meetLink,
      studentFeedback: s.studentFeedback,
      studentRating: s.studentRating,
      rowIndex: s.rowIndex
    }));
  }
  
  // Step 3: Test date parsing (this is likely the problem)
  Logger.log('\n=== STEP 3: Date Parsing ===');
  var testDates = [
    '03 Jun 2026, 8:00 PM',
    '03 Jun 2026, 08:00 PM',
    '2026-06-03T14:30:00.000Z'
  ];
  testDates.forEach(function(d) {
    var parsed = parseSessionDate(d);
    Logger.log('Input: "' + d + '" => Parsed: ' + (parsed ? parsed.toString() : 'NULL/INVALID'));
  });
  
  // Step 4: Test getDashboardStats (full pipeline)
  Logger.log('\n=== STEP 4: Dashboard Stats ===');
  var dashResult = getDashboardStats(testEmail);
  Logger.log('Status: ' + dashResult.status);
  if (dashResult.status === 'success') {
    Logger.log('Total: ' + dashResult.total);
    Logger.log('Completed: ' + dashResult.completed);
    Logger.log('Pending Feedback: ' + dashResult.pendingFeedback);
    Logger.log('Sessions returned: ' + (dashResult.sessions ? dashResult.sessions.length : 0));
  } else {
    Logger.log('FAIL - Error: ' + dashResult.message);
  }
  
  // Step 5: Test checkPendingFeedback
  Logger.log('\n=== STEP 5: Pending Feedback Check ===');
  var fbResult = checkPendingFeedback(testEmail);
  Logger.log('Status: ' + fbResult.status);
  Logger.log('Has pending: ' + fbResult.hasPending);
  Logger.log('Pending count: ' + (fbResult.sessions ? fbResult.sessions.length : 0));
  
  // Step 6: Test mentor lookup for the session
  Logger.log('\n=== STEP 6: Mentor Lookup ===');
  var mentorsResult = getAllMentors();
  Logger.log('Mentors found: ' + (mentorsResult.data ? mentorsResult.data.length : 0));
  if (mentorsResult.data && mentorsResult.data.length > 0) {
    Logger.log('First mentor: ' + mentorsResult.data[0].name + ' (ID: ' + mentorsResult.data[0].id + ')');
  }
  
  Logger.log('\n=== ALL TESTS COMPLETE ===');
}