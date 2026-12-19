import { selectorRule } from "./selectorRule.ts";

const MESSAGE =
    "Assert on what the component renders, or capture a composable's return inside the harness's `setup`; use `nextTick()` from `vue` and `useRouter()` instead of `vm.$nextTick` and `vm.$router`.";

const noImplementationDetails = selectorRule({
    description:
        "Disallow specs reading a component's instance, which changes without its behaviour changing.",
    bans: {
        instance: {
            selector: "MemberExpression[property.name='vm']:not([parent.property.name='$emit'])",
            message: MESSAGE,
        },
        computed: {
            selector: "MemberExpression[computed=true][property.value='vm']",
            message: MESSAGE,
        },
        destructured: { selector: "ObjectPattern > Property[key.name='vm']", message: MESSAGE },
    },
});

export default noImplementationDetails;
