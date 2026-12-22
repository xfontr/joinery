import {
    draftProject,
    estimateOf,
    featuresOf,
    pageId,
    pageProblems,
    PROJECT_ID,
    projectSlug,
    projectView,
    projectYaml,
    receiptOf,
    typedExtra,
    type Capability,
    type NewPage,
    type ReviewRow,
    type TicketSize,
} from "#layers/workflows/shared/workflows.ts";
import type { NewProject } from "#layers/workflows/shared/types/NewProject.ts";
import type { Template } from "#layers/workflows/shared/types/Template.ts";
import type { ComputedRef, Ref } from "vue";

const STEPS = [
    { id: "template", icon: "i-lucide-layout-template" },
    { id: "details", icon: "i-lucide-pencil" },
    { id: "pages", icon: "i-lucide-files" },
    { id: "features", icon: "i-lucide-layers" },
    { id: "review", icon: "i-lucide-check" },
] as const;

type StepId = (typeof STEPS)[number]["id"];

const NO_TICKETS = { block: 0, supervised: 0, fast: 0 } as const satisfies Record<
    TicketSize,
    number
>;

/** A field follows the title until someone types in it, and again once it is cleared. */
const derived = (from: () => string) => {
    const typed = ref<string | null>(null);

    return computed({
        get: () => typed.value ?? from(),
        set: (value: string) => {
            typed.value = value || null;
        },
    });
};

const saveFile = (name: string, text: string) => {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([text], { type: "text/yaml" }));
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 0);
};

interface Draft {
    template: string;
    title: string;
    summary: string;
    switches: Record<string, boolean>;
    pages: { key: number; type: string; title: string }[];
    ticketSize: TicketSize;
}

type Templates = Ref<Template[]>;
type MaybeTemplate = ComputedRef<Template | undefined>;

/** The picked template, or the first one with capabilities until one is picked. */
const useDraftTemplate = (draft: Draft, templates: Templates) => {
    const fallback = computed(
        () =>
            (
                templates.value.find(({ capabilities }) => capabilities.length > 0) ??
                templates.value[0]
            )?.id ?? "",
    );

    const templateId = computed(() => draft.template || fallback.value);
    const template = computed(() => templates.value.find(({ id }) => id === templateId.value));

    const pickTemplate = (picked: string) => {
        if (picked === templateId.value) return;
        draft.switches = {};
        draft.pages = [];
        draft.template = picked;
    };

    return { templateId, template, pickTemplate };
};

/** The id, milestone and area, each following the title until typed over, and their errors. */
const useProjectNames = (draft: Draft, projects: Ref<{ title: string; milestone: string }[]>) => {
    const { t } = useI18n();
    const id = derived(() => projectSlug(draft.title));
    const milestone = derived(() => draft.title.trim());
    const area = derived(() => (id.value ? `app:${id.value}` : ""));

    const idError = computed(() => {
        if (id.value) return PROJECT_ID.test(id.value) ? undefined : t("newProject.errors.id");

        return draft.title.trim() ? t("newProject.errors.idEmpty") : undefined;
    });

    const milestoneError = computed(() => {
        const owner = projects.value.find(
            (project) => project.milestone === milestone.value.trim(),
        );

        return owner ? t("newProject.errors.milestone", { project: owner.title }) : undefined;
    });

    const detailsDone = computed(() =>
        Boolean(
            draft.title.trim() &&
            id.value &&
            !idError.value &&
            milestone.value &&
            !milestoneError.value,
        ),
    );

    return { id, milestone, area, idError, milestoneError, detailsDone };
};

/** The typed pages the draft adds, their problems, and the extra blocks they become. */
const useDraftPages = (draft: Draft, template: MaybeTemplate) => {
    const { t } = useI18n();

    const pages = computed<NewPage[]>(() =>
        draft.pages.map(({ type, title }) => ({ id: pageId(title), type, title: title.trim() })),
    );

    const pageErrors = computed(() =>
        pageProblems(draft.pages, new Set(template.value?.capabilities.map(({ id }) => id))).map(
            (problem) =>
                problem && t(`newProject.pageProblems.${problem.code}`, { id: problem.id }),
        ),
    );

    const extras = computed<Capability[]>(() =>
        pages.value.flatMap((page) => {
            const type = template.value?.types.find(({ id }) => id === page.type);

            return type ? [typedExtra(type, page)] : [];
        }),
    );

    const pageList = computed(() =>
        pages.value
            .map(({ title, type }) => {
                const typeTitle = template.value?.types.find(({ id }) => id === type)?.title;

                return t("newProject.pageItem", { title, type: typeTitle ?? type });
            })
            .join(", "),
    );

    return { pages, pageErrors, extras, pageList };
};

/** The features the switches leave on, and what the draft costs in blocks, tickets and points. */
const useDraftEstimate = (
    draft: Draft,
    template: MaybeTemplate,
    { pages, extras }: { pages: Ref<NewPage[]>; extras: Ref<Capability[]> },
) => {
    const features = computed(() =>
        template.value
            ? featuresOf(draftProject(template.value, draft.switches), template.value)
            : [],
    );

    const toggle = (feature: string, on: boolean) => {
        draft.switches = { ...draft.switches, [feature]: on };
    };

    const estimate = computed(() =>
        template.value ? estimateOf(template.value, draft.switches, extras.value) : null,
    );

    const receipt = computed(() =>
        template.value ? receiptOf(template.value, draft.switches, pages.value) : [],
    );

    const preview = computed(() =>
        template.value
            ? projectView(
                  draftProject(template.value, draft.switches, draft.ticketSize, extras.value),
                  template.value,
                  null,
              )
            : null,
    );

    return {
        features,
        toggle,
        receipt,
        preview,
        blocks: computed(() => estimate.value?.blocks ?? 0),
        tickets: computed(() => estimate.value?.tickets ?? NO_TICKETS),
        points: computed(() => estimate.value?.points ?? 0),
    };
};

/** The wizard's steps, the pages step only when the template has page types. */
const useWizardSteps = (template: MaybeTemplate, isDone: (id: StepId) => boolean) => {
    const { t } = useI18n();
    const step = ref(0);

    const shown = computed(() =>
        STEPS.filter(({ id }) => id !== "pages" || (template.value?.types.length ?? 0) > 0),
    );

    const steps = computed(() =>
        shown.value.map(({ id, icon }) => ({ title: t(`newProject.steps.${id}.title`), icon })),
    );

    const current = computed(() => {
        const { id } = shown.value[step.value] ?? STEPS[0];

        return {
            id,
            question: t(`newProject.steps.${id}.question`),
            hint: t(`newProject.steps.${id}.hint`),
        };
    });

    const last = computed(() => step.value === steps.value.length - 1);
    const canAdvance = computed(() => isDone(current.value.id));

    const next = () => {
        if (canAdvance.value && !last.value) step.value += 1;
    };

    const back = () => {
        step.value -= 1;
    };

    return {
        step,
        steps,
        current,
        last,
        canAdvance,
        next,
        back,
        hasPages: computed(() => shown.value.some(({ id }) => id === "pages")),
    };
};

/** Creating through the dev server, or downloading the file, and the guard until one of them. */
const useProjectOutput = (
    isDirty: () => boolean,
    { id, fields }: { id: Ref<string>; fields: () => Omit<NewProject, "id"> },
) => {
    const { editable, edit } = useWorkflowEdit();
    const done = ref(false);

    const { leaving, leave } = useLeaveGuard(
        () => !done.value && isDirty(),
        () => {
            done.value = true;
        },
    );

    const creating = ref(false);

    const create = async () => {
        creating.value = true;
        const created = await edit({ action: "create", project: id.value, ...fields() });
        creating.value = false;

        if (created) {
            done.value = true;
            await navigateTo(`/workflows/${id.value}`);
        }
    };

    const download = () => saveFile(`${id.value}.yaml`, projectYaml({ id: id.value, ...fields() }));

    return { editable, creating, create, download, leaving, leave };
};

/** The draft and everything read off it: template, names, pages and what it costs. */
const useProjectDraft = (
    templates: Templates,
    projects: Ref<{ title: string; milestone: string }[]>,
) => {
    const draft = reactive<Draft>({
        template: "",
        title: "",
        summary: "",
        switches: {},
        pages: [],
        ticketSize: "block",
    });

    const chosen = useDraftTemplate(draft, templates);
    const names = useProjectNames(draft, projects);
    const pages = useDraftPages(draft, chosen.template);
    const cost = useDraftEstimate(draft, chosen.template, pages);

    const fields = () => ({
        template: chosen.templateId.value,
        title: draft.title.trim(),
        summary: draft.summary.trim(),
        milestone: names.milestone.value.trim(),
        area: names.area.value.trim(),
        switches: draft.switches,
        ticketSize: draft.ticketSize,
        extras: pages.pages.value,
    });

    /** Whether the draft has what a step asks for, so the wizard can move past it. */
    const stepDone = (stepId: StepId): boolean => {
        if (stepId === "template") return chosen.template.value !== undefined;
        if (stepId === "details") return names.detailsDone.value;
        if (stepId === "pages") return pages.pageErrors.value.every((error) => error === null);

        return true;
    };

    return { draft, chosen, names, pages, cost, fields, stepDone };
};

type ProjectDraft = ReturnType<typeof useProjectDraft>;

/** The review step's rows; the pages row only when the wizard showed the pages step. */
const useReviewRows = (
    { draft, chosen, names, pages, cost }: ProjectDraft,
    hasPages: Ref<boolean>,
) => {
    const { t } = useI18n();

    const featureList = (enabled: boolean) =>
        cost.features.value
            .filter((feature) => feature.enabled === enabled)
            .map(({ title }) => title)
            .join(", ") || t("newProject.none");

    return computed((): ReviewRow[] => [
        { label: t("newProject.review.template"), value: chosen.template.value?.title ?? "" },
        { label: t("newProject.review.title"), value: draft.title },
        { label: t("newProject.review.summary"), value: draft.summary || "—" },
        { label: t("newProject.review.id"), value: names.id.value },
        { label: t("newProject.review.milestone"), value: names.milestone.value },
        { label: t("newProject.review.area"), value: names.area.value || "—" },
        { label: t("newProject.review.featuresOn"), value: featureList(true) },
        { label: t("newProject.review.leftOut"), value: featureList(false) },
        ...(hasPages.value
            ? [
                  {
                      label: t("newProject.review.pages"),
                      value: pages.pageList.value || t("newProject.none"),
                  },
              ]
            : []),
        {
            label: t("newProject.review.tickets"),
            value: t("newProject.review.ticketsValue", {
                size: t(`ticketSize.${draft.ticketSize}.title`),
                count: cost.tickets.value[draft.ticketSize],
                blocks: cost.blocks.value,
            }),
        },
        {
            label: t("newProject.review.complexity"),
            value: t("newProject.review.complexityValue", { points: cost.points.value }),
        },
    ]);
};

/** The new-project wizard's draft, steps and estimate; `ready` settles once the templates load. */
export const useNewProject = () => {
    const read = useWorkflows();

    const project = useProjectDraft(
        computed(() => read.data.value.templates),
        computed(() => read.data.value.projects),
    );

    const { draft, chosen, names, pages, cost } = project;

    const wizard = useWizardSteps(chosen.template, project.stepDone);
    const untouched = JSON.stringify(draft);

    const output = useProjectOutput(
        () => wizard.step.value > 0 || JSON.stringify(draft) !== untouched,
        { id: names.id, fields: project.fields },
    );

    const review = useReviewRows(project, wizard.hasPages);

    return {
        draft,
        step: wizard.step,
        steps: wizard.steps,
        id: names.id,
        milestone: names.milestone,
        area: names.area,
        next: wizard.next,
        back: wizard.back,
        create: output.create,
        download: output.download,
        leaving: output.leaving,
        leave: output.leave,
        pickTemplate: chosen.pickTemplate,
        toggle: cost.toggle,
        view: computed(() => ({
            step: wizard.current.value,
            templates: read.data.value.templates,
            templateId: chosen.templateId.value,
            template: chosen.template.value,
            idError: names.idError.value,
            milestoneError: names.milestoneError.value,
            features: cost.features.value,
            pageErrors: pages.pageErrors.value,
            review: review.value,
            preview: cost.preview.value,
        })),
        footer: computed(() => ({
            id: names.id.value,
            first: wizard.step.value === 0,
            last: wizard.last.value,
            canAdvance: wizard.canAdvance.value,
            editable: output.editable,
            creating: output.creating.value,
        })),
        summary: computed(() => ({
            template: chosen.template.value?.title ?? null,
            title: draft.title,
            blocks: cost.blocks.value,
            tickets: cost.tickets.value,
            points: cost.points.value,
            receipt: cost.receipt.value,
        })),
        ready: read,
    };
};
