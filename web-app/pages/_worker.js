// The pages are plain files. Only the push calls and the calendar file come here, and go on to the push server as they are.
const pass = { fetch: (request, env) => env.PUSH.fetch(request) };
export default pass;
