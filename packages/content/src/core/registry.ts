import type ContentProvider from "#core/ports/ContentProvider";
import type { HttpClient } from "#core/ports/HttpClient";
import { UndefinedVendorError } from "#core/domain/errors";
import type { Vendor } from "#core/domain/vendor";

const providers = {
    imagekit: () => import("#core/adapters/providers/imagekit/ImageKitProvider"),
    wordpress: () => import("#core/adapters/providers/wordpress/WordpressProvider"),
};

export type VendorName = keyof typeof providers;

export const VENDOR_NAMES = Object.keys(providers) as VendorName[];

export type ProviderOf<N extends VendorName> = InstanceType<
    Awaited<ReturnType<(typeof providers)[N]>>["default"]
>;

type OptionsFieldOf<N extends VendorName> = [keyof ProviderOf<N>["options"]] extends [never]
    ? { options?: never }
    : { options: ProviderOf<N>["options"] };

export type VendorConfig = {
    [N in VendorName]: Omit<Vendor, "options"> & { name: N } & OptionsFieldOf<N>;
}[VendorName];

type ProviderConstructor = new (vendor: VendorConfig, http: HttpClient) => ContentProvider;

export const isVendorName = (name: string | undefined): name is VendorName =>
    VENDOR_NAMES.includes(name as VendorName);

/** The vendor's provider, typed by its name, so a literal config gets that vendor's readers. */
const createProvider = async <C extends VendorConfig>(
    vendor: C,
    http: HttpClient,
): Promise<ProviderOf<C["name"]>> => {
    const name = vendor?.name;

    if (!isVendorName(name)) throw new UndefinedVendorError(name, VENDOR_NAMES);

    const module = await providers[name]();

    const Provider = module.default as ProviderConstructor;

    return new Provider(vendor, http) as ProviderOf<C["name"]>;
};

export default createProvider;
