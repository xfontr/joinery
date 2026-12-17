import type { EditProblem } from "#layers/workflows/shared/types/EditProblem.ts";
import type { Workflows } from "#layers/workflows/shared/workflows.ts";

const NONE: Workflows = { templates: [], projects: [], problems: [] };

/** Baked at build like every server route here; under `nuxt dev` it re-reads `data/workflows` on refresh. */
export const useWorkflows = () =>
    useFetch<Workflows>("/api/workflows", { key: "workflows", default: () => NONE });

/** Only `nuxt dev` has a server to write through; the static build offers the file as a download. */
export const useWorkflowEdit = () => {
    const toast = useToast();
    const { t } = useI18n();

    const editable = import.meta.dev;

    const edit = async (body: Record<string, unknown>): Promise<boolean> => {
        try {
            await $fetch("/api/workflows/edit", { method: "POST", body });
            await refreshNuxtData("workflows");
            return true;
        } catch (cause) {
            const problem = (cause as { data?: { data?: EditProblem } } | null)?.data?.data;
            const message = problem
                ? t(`workflowEdit.problems.${problem.code}`, problem.params)
                : t("workflowEdit.failed");
            toast.add({ title: message, color: "error", icon: "i-lucide-triangle-alert" });
            return false;
        }
    };

    return { editable, edit };
};
