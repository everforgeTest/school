const ServiceTypes = require('./Constants/ServiceTypes');
const { StudentController } = require('./Controllers/Student.Controller');
const { CourseController } = require('./Controllers/Course.Controller');
const { EnrollmentController } = require('./Controllers/Enrollment.Controller');
const { UpgradeController } = require('./Controllers/Upgrade.Controller');

class Controller {
  async handleRequest(user, message, isReadOnly) {
    let result = {};
    const svc = message.Service;

    if (svc === ServiceTypes.UPGRADE) {
      const up = new UpgradeController(message);
      result = await up.handleRequest();
    } else if (svc === ServiceTypes.STUDENT) {
      const st = new StudentController(message);
      result = await st.handleRequest();
    } else if (svc === ServiceTypes.COURSE) {
      const cs = new CourseController(message);
      result = await cs.handleRequest();
    } else if (svc === ServiceTypes.ENROLLMENT) {
      const en = new EnrollmentController(message);
      result = await en.handleRequest();
    } else {
      result = { error: { message: 'Invalid service' } };
    }

    await this._sendOutput(user, result);
  }

  async _sendOutput(user, response) {
    try {
      await user.send(response);
    } catch (e) {
      console.error('Failed to send response:', e);
    }
  }
}

module.exports = { Controller };
