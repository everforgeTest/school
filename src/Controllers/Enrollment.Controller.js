const { EnrollmentService } = require('../Services/Domain.Services/Enrollment.service');

class EnrollmentController {
  constructor(message) {
    this._message = message;
    this._service = new EnrollmentService(message);
  }

  async handleRequest() {
    try {
      switch (this._message.Action) {
        case 'CreateEnrollment':
          return await this._service.createEnrollment();
        case 'GetEnrollmentById':
          return await this._service.getEnrollmentById();
        case 'GetAllEnrollments':
          return await this._service.getAllEnrollments();
        case 'DeleteEnrollment':
          return await this._service.deleteEnrollment();
        default:
          return { error: { message: 'Invalid action' } };
      }
    } catch (e) {
      return { error: { message: e.message } };
    }
  }
}

module.exports = { EnrollmentController };
