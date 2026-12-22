import type { ESLint } from "eslint";
import arrayChainShape from "./arrayChainShape.ts";
import disableNeedsReason from "./disableNeedsReason.ts";
import layerBoundaries from "./layerBoundaries.ts";
import lengthAsCondition from "./lengthAsCondition.ts";
import lookupTableShape from "./lookupTableShape.ts";
import namedDefaultExport from "./namedDefaultExport.ts";
import noApiTypeArgument from "./noApiTypeArgument.ts";
import noFlatMapFilter from "./noFlatMapFilter.ts";
import noImplementationDetails from "./noImplementationDetails.ts";
import noNestedPromiseAll from "./noNestedPromiseAll.ts";
import noParentImports from "./noParentImports.ts";
import noPlainFetch from "./noPlainFetch.ts";
import noSilentCatch from "./noSilentCatch.ts";
import noTemplateCall from "./noTemplateCall.ts";
import propsShape from "./propsShape.ts";
import pureArrayCallback from "./pureArrayCallback.ts";
import requireRouteMeta from "./requireRouteMeta.ts";
import templateGlobalI18n from "./templateGlobalI18n.ts";

const joinery: ESLint.Plugin = {
    meta: { name: "joinery" },
    rules: {
        "array-chain-shape": arrayChainShape,
        "disable-needs-reason": disableNeedsReason,
        "layer-boundaries": layerBoundaries,
        "length-as-condition": lengthAsCondition,
        "lookup-table-shape": lookupTableShape,
        "named-default-export": namedDefaultExport,
        "no-api-type-argument": noApiTypeArgument,
        "no-flat-map-filter": noFlatMapFilter,
        "no-implementation-details": noImplementationDetails,
        "no-nested-promise-all": noNestedPromiseAll,
        "no-parent-imports": noParentImports,
        "no-plain-fetch": noPlainFetch,
        "no-silent-catch": noSilentCatch,
        "no-template-call": noTemplateCall,
        "props-shape": propsShape,
        "pure-array-callback": pureArrayCallback,
        "require-route-meta": requireRouteMeta,
        "template-global-i18n": templateGlobalI18n,
    },
};

export default joinery;
