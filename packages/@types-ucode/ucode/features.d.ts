// interface IUcodeFeatures {}

// interface IUcodeFeaturesDefaults {
//   mayBeOnErrorFs: true
//   mayBeOnErrorIo: true
//   mayBeOnErrorResolv: true
//   mayBeOnErrorRtnl: true
//   mayBeOnErrorSocket: true
//   mayBeOnErrorUbus: true
//   mayBeOnErrorUci: true
//   mayBeOnErrorUloop: true
//   uciErrorOnGetsNotFound: true
// }

// // prettier-ignore
// type GetUcodeFeature<F extends keyof IUcodeFeaturesDefaults> =
//   F extends keyof IUcodeFeatures
//     ? IUcodeFeatures[F]
//     : IUcodeFeaturesDefaults[F]
