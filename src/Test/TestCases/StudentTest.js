async function runStudentTests(client, asserts) {
  const { assertSuccessResponse, assertEqual } = asserts;

  const createPayload = { Service: 'Student', Action: 'CreateStudent', data: { name: 'Alice', email: 'alice@example.com', age: 17, grade: '11' } };
  const createRes = await client.submitContractReadRequest(Buffer.from(JSON.stringify(createPayload)));
  const createObj = JSON.parse(createRes.toString());
  assertSuccessResponse(createObj, 'Student create');

  const getAllPayload = { Service: 'Student', Action: 'GetAllStudents' };
  const getAllRes = await client.submitContractReadRequest(Buffer.from(JSON.stringify(getAllPayload)));
  const allObj = JSON.parse(getAllRes.toString());
  assertSuccessResponse(allObj, 'Get all students');
  const found = (allObj.success || []).find(s => s.Email === 'alice@example.com');
  assertEqual(!!found, true, 'Created student should be in the list');
}

module.exports = { runStudentTests };
