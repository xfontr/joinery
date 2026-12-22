import { format, formatVue, formatJson } from "./format.ts";
import arrowFunctions from "./arrowFunctions.ts";
import destructuring from "./destructuring.ts";
import jsonc from "./jsonc.ts";
import boundaries from "./boundaries.ts";
import vitestConfig from "./vitest.ts";
import baseIgnores from "./ignores.ts";
import coreIsolation from "./coreIsolation.ts";
import layerIsolation from "./layerIsolation.ts";
import layerBoundaries from "./layerBoundaries.ts";
import layerImports from "./layerImports.ts";
import { constTables, constTablesVue } from "./constTables.ts";
import propsInterface from "./propsInterface.ts";
import pageShape from "./pageShape.ts";
import { disableReasons, disableReasonsVue } from "./disableReasons.ts";
import { defaultExports, defaultExportsVue } from "./defaultExports.ts";
import templateI18n from "./templateI18n.ts";
import templateCalls from "./templateCalls.ts";
import { typeDefinitions, typeDefinitionsVue } from "./typeDefinitions.ts";
import { useBeforeDefine, useBeforeDefineVue } from "./useBeforeDefine.ts";
import noConsole from "./console.ts";
import { unsafeCode, unsafeCodeVue } from "./unsafeCode.ts";
import e2eFixture from "./e2eFixture.ts";
import configFiles from "./configFiles.ts";
import pureDomain from "./pureDomain.ts";
import routeMeta from "./routeMeta.ts";
import tailwind from "./tailwind.ts";
import i18nKeys from "./i18nKeys.ts";
import regexp from "./regexp.ts";
import awaitInLoop from "./awaitInLoop.ts";
import arrayChains from "./arrayChains.ts";
import promises from "./promises.ts";
import functionLength from "./functionLength.ts";
import errors from "./errors.ts";
import ternaries from "./ternaries.ts";
import lengthChecks from "./lengthChecks.ts";
import sortCompare from "./sortCompare.ts";
import sonarjs from "./sonarjs.ts";

const shared: object[] = [
    format,
    ...formatJson,
    arrowFunctions,
    destructuring,
    jsonc,
    boundaries,
    ...coreIsolation,
    constTables,
    typeDefinitions,
    useBeforeDefine,
    regexp,
    awaitInLoop,
    arrayChains,
    promises,
    functionLength,
    errors,
    ternaries,
    lengthChecks,
    sortCompare,
    sonarjs,
    noConsole,
    unsafeCode,
    e2eFixture,
    disableReasons,
    defaultExports,
    configFiles,
];

const vueOnly: object[] = [
    formatVue,
    ...layerIsolation,
    layerImports,
    constTablesVue,
    propsInterface,
    pageShape,
    templateI18n,
    templateCalls,
    typeDefinitionsVue,
    useBeforeDefineVue,
    unsafeCodeVue,
    disableReasonsVue,
    defaultExportsVue,
];

export {
    shared,
    vueOnly,
    vitestConfig,
    baseIgnores,
    routeMeta,
    tailwind,
    i18nKeys,
    layerBoundaries,
    pureDomain,
};
