import { eslint } from "@joinery/configs";

export default [...eslint.createNuxtConfig(), { ignores: ["designs"] }];
