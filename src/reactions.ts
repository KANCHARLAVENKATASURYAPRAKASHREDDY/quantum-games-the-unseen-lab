// Each response is gated by a setting or observation from the current trial.
export function react(id: number, v: string[], trace: number[], text: string) {
  const [a, b, c] = v
  switch (id) {
    case 4:
      if (c === 'Block B')
        return 'I lost half the beam on average. The interference needed both amplitudes.'
      break
    case 5:
      if (b === '1000' && a === '60')
        return 'The amplitude was a half. Squaring it gives a quarter, not a half.'
      break
    case 6:
      if (b === 'Momentum')
        return 'I used a fresh batch. I didn’t disturb these particles with a position test.'
      break
    case 7:
      if (a === 'Off') return 'The gradient is off. I can’t sort the beam yet.'
      if (c !== 'None' && b === '+Z')
        return 'My selected X beam has forgotten that sharp Z prediction.'
      break
    case 8:
      if (a === b)
        return 'Every pair disagreed. Yet either notebook alone still looks random.'
      break
    case 9:
      if (
        c === '45' &&
        a === '0' &&
        b === '90' &&
        v[3] === '−45' &&
        v[4] === 'Singlet' &&
        +text.split(' ')[1] > 2
      )
        return 'The sum exceeds two. Can independent local instructions account for this margin?'
      break
    case 10:
      if (b === 'Open')
        return 'I left the exit open. One port clicked, but I haven’t measured a history.'
      break
    case 11:
      if (c === 'Path')
        return 'These partners preserve path information. Sorting them doesn’t recover the stripes.'
      break
    case 12:
      if (b === a.slice(1))
        return 'This axis agrees with the preparation. Let me try the incompatible one.'
      break
    case 13:
      if (+a === 0)
        return 'I’ve isolated the paths. Phase is still available at the screen.'
      break
    case 14:
      if (!trace[0])
        return 'Nothing arrived this time. That doesn’t prove the transmission probability is zero.'
      break
    case 15:
      if (b === 'On')
        return 'Now the current is steady. I need to read the motion of the tip instead.'
      break
    case 16:
      if (b === 'Planck')
        return 'The quantized curve follows the short wavelength tail. I’ll check another temperature.'
      break
    case 17:
      if (+c > 0 && !trace[0] && !text.startsWith('Below'))
        return 'The voltage may be turning the electrons back. I’ll lower it and check.'
      break
    case 18:
      if (b === 'Removed')
        return 'The crystal is out. I’ve lost my diffraction ring.'
      break
    case 19:
      if (text.startsWith('Matched'))
        return 'That wavelength fits the gap. Now I can try to identify another line.'
      break
    case 20:
      if (text.startsWith('Placed'))
        return 'The labels differ. I can file that card.'
      break
    case 21:
      if (a === '1')
        return 'With one check at the end, the whole pulse has time to transfer the state.'
      break
    case 22:
      if (a === '0' && b === 'Parallel')
        return 'No coincidences. The two ways to leave through different ports cancel.'
      break
    case 23:
      if (trace[0] > 0)
        return 'A dark click. In my calibrated model that rules out a clear arm.'
      if (b === '1' && trace[1])
        return 'A bright click. That alone can’t tell me whether the arm was clear.'
      break
    case 24:
      if (+a === 1)
        return 'A whole flux quantum brings the bands back into alignment.'
      break
    case 25:
      if (c === 'Pure')
        return 'I can advance the phase. A single energy state keeps the same density.'
      break
    case 26:
      if (a === '+' && b === 'X')
        return 'I see both matching pairs. Two independent plus states would give only plus plus.'
      break
    case 28:
      if (b === 'Yes')
        return 'Reading the middle bit has removed the phase advantage.'
      break
    case 29:
      if (+text.split(' ').at(-1)! < 0.2)
        return 'My arrows nearly close the loop. Large contributions can leave a small sum.'
      break
    case 30:
      if (a === 'X')
        return 'In this basis the phase bit tells me which signs match.'
      break
    case 31:
      if (b === 'One')
        return 'Closing a slit changes the guiding wave as well as the available positions.'
      break
    case 32:
      if (a === 'Bob')
        return 'I’m at the other station. A different relation isn’t a different opinion.'
      break
    case 33:
      if (b === 'X')
        return 'My diagonal state gives even odds along X, whatever I wrote for Z.'
      break
    case 34:
      if (b === 'Merge')
        return 'I can’t merge these incompatible alternatives into one probability table.'
      break
    case 35:
      if (+c > 0)
        return 'Even ordinary noise lowers visibility. I need an independent noise estimate.'
      break
  }
}
