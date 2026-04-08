const Tables = require('../../Constants/Tables');
const { SqliteDatabase } = require('../Common.Services/dbHandler').default;
const settings = require('../../settings.json').settings;
const { SharedService } = require('../Common.Services/SharedService');

class EnrollmentService {
  constructor(message) {
    this._message = message;
    this._dbContext = new SqliteDatabase(settings.dbPath);
  }

  async createEnrollment() {
    const resObj = {};
    this._dbContext.open();
    try {
      const d = this._message.data || {};
      const enr = {
        StudentId: d.studentId,
        CourseId: d.courseId,
        EnrolledOn: SharedService.getCurrentTimestamp(),
        Status: d.status || 'Active',
        ConcurrencyKey: SharedService.generateConcurrencyKey()
      };
      const r = await this._dbContext.insertValue(Tables.ENROLLMENTS, enr);
      resObj.success = { id: r.lastId };
    } catch (e) { resObj.error = { message: e.message }; }
    finally { this._dbContext.close(); }
    return resObj;
  }

  async getEnrollmentById() {
    const resObj = {};
    this._dbContext.open();
    try {
      const id = this._message.data && this._message.data.id;
      const r = await this._dbContext.findById(Tables.ENROLLMENTS, id);
      if (!r) resObj.error = { message: 'Not found' };
      else resObj.success = r;
    } catch (e) { resObj.error = { message: e.message }; }
    finally { this._dbContext.close(); }
    return resObj;
  }

  async getAllEnrollments() {
    const resObj = {};
    this._dbContext.open();
    try {
      const rows = await this._dbContext.getValues(Tables.ENROLLMENTS, {});
      resObj.success = rows;
    } catch (e) { resObj.error = { message: e.message }; }
    finally { this._dbContext.close(); }
    return resObj;
  }

  async deleteEnrollment() {
    const resObj = {};
    this._dbContext.open();
    try {
      const id = this._message.data && this._message.data.id;
      const r = await this._dbContext.deleteValues(Tables.ENROLLMENTS, { Id: id });
      resObj.success = { changes: r.changes };
    } catch (e) { resObj.error = { message: e.message }; }
    finally { this._dbContext.close(); }
    return resObj;
  }
}

module.exports = { EnrollmentService };
