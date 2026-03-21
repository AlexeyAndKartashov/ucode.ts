interface IUcodeFeatures {}

interface IUcodeFeaturesDefaults {
  mayBeOnError: true
}

// prettier-ignore
type GetUcodeFeature<F extends keyof IUcodeFeaturesDefaults> =
  F extends keyof IUcodeFeatures
    ? IUcodeFeatures[F]
    : IUcodeFeaturesDefaults[F]
