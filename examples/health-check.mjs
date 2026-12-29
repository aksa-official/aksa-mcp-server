import { checkHealth, loadConfig } from "../dist/index.js";

const config = loadConfig();
const result = await checkHealth(config);
console.log(JSON.stringify(result, null, 2));
