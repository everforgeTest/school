const { StudentService } = require('../Services/Domain.Services/Student.service');

class StudentController {
  constructor(message) {
    this._message = message;
    this._service = new StudentService(message);
  }

  async handleRequest() {
    try {
      switch (this._message.Action) {
        case 'CreateStudent':
          return await this._service.createStudent();
        case 'GetStudentById':
          return await this._service.getStudentById();
        case 'GetAllStudents':
          return await this._service.getAllStudents();
        case 'UpdateStudent':
          return await this._service.updateStudent();
        case 'DeleteStudent':
          return await this._service.deleteStudent();
        default:
          return { error: { message: 'Invalid action' } };
      }
    } catch (e) {
      return { error: { message: e.message } };
    }
  }
}

module.exports = { StudentController };
