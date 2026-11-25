import { resolve } from "path";
import { generateApi } from "swagger-typescript-api";

await generateApi({
  fileName: "Api.ts",
  output: resolve(process.cwd(), "./src/shared/api"),
  input: resolve(process.cwd(), "../web-backend-availability/docs/swagger.json"),
  httpClientType: "axios",
  singleHttpClient: true,
});
