const Tables = require('../../Constants/Tables');
const { SqliteDatabase } = require('../Common.Services/dbHandler').default;
const settings = require('../../settings.json').settings;
const { SharedService } = require('../Common.Services/SharedService');

class CourseService {
  constructor(message) {
    this._message = message;
    this._dbContext = new SqliteDatabase(settings.dbPath);
  }

  async createCourse() {
    const resObj = {};
    this._dbContext.open();
    try {
      const d = this._message.data || {};
      const course = {
        Code: d.code,
        Title: d.title,
        Description: d.description || null,
        CreatedOn: SharedService.getCurrentTimestamp(),
        LastUpdatedOn: SharedService.getCurrentTimestamp(),
        ConcurrencyKey: SharedService.generateConcurrencyKey()
      };
      const r = await this._dbContext.insertValue(Tables.COURSES, course);
      resObj.success = { id: r.lastId };
    } catch (e) {
      resObj.error = { message: e.message };
    } finally {
      this._dbContext.close();
    }
    return resObj;
  }

  async getCourseById() {
    const resObj = {};
    this._dbContext.open();
    try {
      const id = this._message.data && this._message.data.id;
      const r = await this._dbContext.findById(Tables.COURSES, id);
      if (!r) resObj.error = { message: 'Not found' };
      else resObj.success = r;
    } catch (e) { resObj.error = { message: e.message }; }
    finally { this._dbContext.close(); }
    return resObj;
  }

  async getAllCourses() {
    const resObj = {};
    this._dbContext.open();
    try {
      const rows = await this._dbContext.getValues(Tables.COURSES, {});
      resObj.success = rows;
    } catch (e) { resObj.error = { message: e.message }; }
    finally { this._dbContext.close(); }
    return resObj;
  }

  async updateCourse() {
    const resObj = {};
    this._dbContext.open();
    try {
      const d = this._message.data || {};
      const id = d.id;
      const updates = {};
      if (d.code !== undefined) updates.Code = d.code;
      if (d.title !== undefined) updates.Title = d.title;
      if (d.description !== undefined) updates.Description = d.description;
      updates.LastUpdatedOn = SharedService.getCurrentTimestamp();
      const r = await this._dbContext.updateValue(Tables.COURSES, updates, { Id: id });
      resObj.success = { changes: r.changes };
    } catch (e) { resObj.error = { message: e.message }; }
    finally { this._dbContext.close(); }
    return resObj;
  }

  async deleteCourse() {
    const resObj = {};
    this._dbContext.open();
    try {
      const id = this._message.data && this._message.data.id;
      const r = await this._dbContext.deleteValues(Tables.COURSES, { Id: id });
      resObj.success = { changes: r.changes };
    } catch (e) { resObj.error = { message: e.message }; }
    finally { this._dbContext.close(); }
    return resObj;
  }
}

module.exports = { CourseService };
