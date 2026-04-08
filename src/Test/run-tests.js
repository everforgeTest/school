const { connect, assertEqual, assertSuccessResponse, assertErrorResponse } = require('./test-utils');
const { runStudentTests } = require('./TestCases/StudentTest');

(async () => {
  try {
    const client = await connect(['ws://localhost:8081']);
    await runStudentTests(client, { assertEqual, assertSuccessResponse, assertErrorResponse });
    console.log('All tests passed.');
    process.exit(0);
  } catch (e) {
    console.error('Tests failed:', e);
    process.exit(1);
  }
})();
