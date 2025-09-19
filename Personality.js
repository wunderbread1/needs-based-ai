class Personality{
  constructor(decayModifiers = {}, desireWeights = {}) {
    this.decayModifiers = decayModifiers;   // needName -> multiplier (e.g. hunger: 1.5)
    this.desireWeights = desireWeights;     // needName -> importance score
  }

  getDecayModifier(needName) {
    return this.decayModifiers[needName] ?? 1;
  }

  getDesireWeight(needName) {
    return this.desireWeights[needName] ?? 1;
  }
}
