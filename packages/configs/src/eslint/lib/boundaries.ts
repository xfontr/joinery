import nx from "@nx/eslint-plugin";

const boundaries: object = {
    files: ["**/*.ts", "**/*.tsx", "**/*.vue", "**/*.js"],
    plugins: { "@nx": nx },
    rules: {
        "@nx/enforce-module-boundaries": [
            "error",
            {
                allow: [],
                // Browsers lazy-load it while servers import `/node`, which crashes this check
                checkDynamicDependenciesExceptions: ["@joinery/observability"],
                depConstraints: [
                    {
                        sourceTag: "type:app",
                        onlyDependOnLibsWithTags: [
                            "type:nuxt-baseline",
                            "type:integration",
                            "type:observability",
                            "type:config",
                        ],
                    },
                    {
                        sourceTag: "type:nuxt-baseline",
                        onlyDependOnLibsWithTags: [
                            "type:integration",
                            "type:observability",
                            "type:config",
                        ],
                    },
                    { sourceTag: "type:integration", onlyDependOnLibsWithTags: ["type:config"] },
                    { sourceTag: "type:observability", onlyDependOnLibsWithTags: ["type:config"] },
                    { sourceTag: "type:infra", onlyDependOnLibsWithTags: ["type:config"] },
                    { sourceTag: "type:tooling", onlyDependOnLibsWithTags: ["type:config"] },
                    { sourceTag: "type:config", onlyDependOnLibsWithTags: [] },
                    { sourceTag: "scope:shared", onlyDependOnLibsWithTags: ["scope:shared"] },
                    {
                        sourceTag: "scope:alba-tomico",
                        onlyDependOnLibsWithTags: ["scope:alba-tomico", "scope:shared"],
                    },
                    {
                        sourceTag: "scope:huella-legal",
                        onlyDependOnLibsWithTags: ["scope:huella-legal", "scope:shared"],
                    },
                    {
                        sourceTag: "scope:marina-roustan",
                        onlyDependOnLibsWithTags: ["scope:marina-roustan", "scope:shared"],
                    },
                    {
                        sourceTag: "scope:portfolio",
                        onlyDependOnLibsWithTags: ["scope:portfolio", "scope:shared"],
                    },
                    {
                        sourceTag: "scope:testimonios-para-la-historia",
                        onlyDependOnLibsWithTags: [
                            "scope:testimonios-para-la-historia",
                            "scope:shared",
                        ],
                    },
                    {
                        sourceTag: "scope:internal",
                        onlyDependOnLibsWithTags: ["scope:internal", "scope:shared"],
                    },
                    {
                        sourceTag: "scope:tooling",
                        onlyDependOnLibsWithTags: ["scope:tooling", "scope:shared"],
                    },
                    {
                        sourceTag: "scope:infra",
                        onlyDependOnLibsWithTags: ["scope:infra", "scope:shared"],
                    },
                ],
            },
        ],
    },
};

export default boundaries;
