import { AudioSource, engine, Entity, InputAction, pointerEventsSystem } from '@dcl/sdk/ecs'

type DJMix = {
  title: string
  src: string
}

// Keep the mixes in play order. Add each new compressed local file here; the
// playlist advances when a mix finishes and repeats from the first entry.
const DJ_MIXES: DJMix[] = [
  {
    title: 'Jnr SA · Live at ROOTS IX AfroHouse Mix',
    src: 'assets/Audio/jnr_sa_roots_ix.mp3'
  }
]
const DJ_MUSIC_LEVEL_DB = -12
const db = (decibels: number) => Math.pow(10, decibels / 20)

export function setupDJMusic(booth: Entity, playControls: Entity[]) {
  if (DJ_MIXES.length === 0) return

  AudioSource.create(booth, {
    audioClipUrl: DJ_MIXES[0].src,
    playing: false,
    loop: DJ_MIXES.length === 1,
    volume: db(DJ_MUSIC_LEVEL_DB),
    global: false
  })

  let currentMixIndex = 0
  let wasPlaying = false

  const playCurrentMix = () => {
    AudioSource.playSound(booth, DJ_MIXES[currentMixIndex].src)
    wasPlaying = true
  }

  for (const control of playControls) {
    pointerEventsSystem.onPointerDown(
      {
        entity: control,
        opts: {
          button: InputAction.IA_PRIMARY,
          hoverText: 'Play / stop DJ mixes'
        }
      },
      () => {
        if (AudioSource.get(booth).playing ?? false) {
          AudioSource.stopSound(booth)
          wasPlaying = false
          return
        }

        playCurrentMix()
      }
    )
  }

  engine.addSystem(() => {
    const isPlaying = AudioSource.get(booth).playing ?? false
    if (wasPlaying && !isPlaying) {
      currentMixIndex = (currentMixIndex + 1) % DJ_MIXES.length
      playCurrentMix()
    } else if (isPlaying) {
      wasPlaying = true
    }
  })
}
