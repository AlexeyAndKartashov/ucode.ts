**English** | [Russian](https://github.com/alexeyandkartashov/ucode.ts/blob/master/.changeset/README.ru.md)

# Changesets

Add a changeset for every user-facing package change:

```sh
pnpm changeset
```

Select the affected packages and choose `patch`, `minor`, or `major`. Include a
short user-facing summary; it becomes part of the package changelog. Commit the
generated Markdown file with the change.

When changesets are merged to `master`, the release workflow opens or updates a
version pull request. Review and merge that PR to publish the versioned public
packages to npm. Private workspace packages are not versioned or published.

For a local preview of the version and changelog updates, run
`pnpm version-packages`. This consumes the changesets and edits package
manifests and changelogs, so run it on a branch and commit those changes.
