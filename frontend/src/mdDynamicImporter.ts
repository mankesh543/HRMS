const mdDynamicImporter = async ({
    mdPath,
    mdName,
    mdPrefixPath = 'ui-components',
    mdType = 'ts',
}: {
    mdPath: string
    mdName: string
    mdPrefixPath?: string
    mdType?: string
}) => {
    return { default: '' }
}

export default mdDynamicImporter
