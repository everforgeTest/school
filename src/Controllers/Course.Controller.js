const { CourseService } = require('../Services/Domain.Services/Course.service');

class CourseController {
  constructor(message) {
    this._message = message;
    this._service = new CourseService(message);
  }

  async handleRequest() {
    try {
      switch (this._message.Action) {
        case 'CreateCourse':
          return await this._service.createCourse();
        case 'GetCourseById':
          return await this._service.getCourseById();
        case 'GetAllCourses':
          return await this._service.getAllCourses();
        case 'UpdateCourse':
          return await this._service.updateCourse();
        case 'DeleteCourse':
          return await this._service.deleteCourse();
        default:
          return { error: { message: 'Invalid action' } };
      }
    } catch (e) {
      return { error: { message: e.message } };
    }
  }
}

module.exports = { CourseController };
