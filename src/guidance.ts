// A concrete second experiment, chosen from the apparatus state.
export function suggestion(id: number, [a, b, c, d]: string[], text: string) {
  switch (id) {
    case 4:
      return b === 'Open'
        ? 'Insert the final splitter without touching the phase.'
        : c === 'Both'
          ? 'Block B. Compare the missing counts as well as port A.'
          : 'Restore both paths and choose 180°.'
    case 5:
      return b === '1'
        ? 'Keep the same angle. Send 1,000 photons and divide the count by 1,000.'
        : 'Try 60°. Compare the fraction to ½ and to ¼.'
    case 6:
      return b === 'Position'
        ? 'Switch to momentum at this same width. Pin the two spreads.'
        : 'Halve the width, then measure both channels again.'
    case 7:
      return a === 'Off'
        ? 'Turn the gradient on to resolve the beam.'
        : b === 'Silver'
          ? 'Prepare +Z. Compare no filter with a selected +X output.'
          : 'Change only the X filter and expose again.'
    case 8:
      return a === b
        ? 'Rotate Bob by 90°. Compare his local total with the joint correlation.'
        : 'Match the axes. Can either station alone spot the change?'
    case 9:
      return 'Change only Source. Compare |S| with 2, measured in units of the displayed standard error.'
    case 10:
      return 'Launch again, then switch the exit before detection. Repeat to see a frequency.'
    case 11:
      return c === 'Path'
        ? 'Choose Erase and compare the two complementary films.'
        : 'Run with the Path basis. Keep the phase unchanged.'
    case 12:
      return 'Try a different outside description. Can the communicated entry distinguish them?'
    case 13:
      return 'Keep Contacts fixed and compare zero coupling with 0.6.'
    case 14:
      return 'Double the width at fixed energy. Compare transmitted fractions on a log scale.'
    case 15:
      return b === 'Off'
        ? 'Engage the servo. The vertical scale will now be height.'
        : 'Change the bias at fixed height setting. Does the apparent surface change?'
    case 16:
      return 'Keep the Planck fit. Double 3000 K to 6000 K and compare peak wavelengths.'
    case 17:
      return 'At 450 nm, move the stop voltage from zero to 0.6 V. Try bright and dim beams.'
    case 18:
      return 'Raise 100 V to 400 V. Compare the wavelength ratio with the radius ratio.'
    case 19:
      return 'Try lower n = 2 and upper n = 3. Tune near the predicted wavelength.'
    case 20:
      return text.startsWith('Forbidden')
        ? 'Try the other spin. If both are occupied, advance to 2s.'
        : 'Try exactly the same card again.'
    case 21:
      return 'Compare one and fifty checks during the same total pulse.'
    case 22:
      return a !== '0'
        ? 'Set delay to zero with parallel polarizations.'
        : 'Keep zero delay. Cross one polarization.'
    case 23:
      return 'Compare the dark click rate with a clear arm over 1,000 trials.'
    case 24:
      return 'Set the overlay on and compare half a flux quantum with one.'
    case 25:
      return 'Compare 0° and 180° at fixed width with two waves, then with a pure state.'
    case 26:
      return 'Choose + and test in X. Compare the two joint peaks with the independent-copy prediction.'
    case 27:
      return 'Try a different input. Read the two bits before choosing I, X, Z or XZ.'
    case 28:
      return 'At 180° leave the last H in and switch on the middle readout.'
    case 29:
      return 'Keep two routes. Move only the endpoint and compare the arrow sums.'
    case 30:
      return 'Repeat in the other basis. Check which of the two bits sorts matching outcomes.'
    case 31:
      return 'Move Start only. The plate stays fixed while the illustrative path changes.'
    case 32:
      return 'Swap stations. Compare the local entry before and after contact.'
    case 33:
      return 'Choose X with two very different Z priors. Compare the assigned X probabilities.'
    case 34:
      return 'Try intermediate Z and separate ledgers before attempting a merger.'
    case 35:
      return 'Increase particle count to 10¹⁶. Now increase noise without changing the model rate.'
    default:
      return 'Select GRW against Everett, Massive paths and 0.01 precision. Choose your predicted observation.'
  }
}
