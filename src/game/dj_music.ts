import { AudioSource, engine, Entity, InputAction, pointerEventsSystem } from '@dcl/sdk/ecs'
import { DJ_MIXES } from './dj_playlist.generated'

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

  // Start as soon as this scene loads. The track keeps playing outside the house too.
  playCurrentMix()

  for (const control of playControls) {
    pointerEventsSystem.onPointerDown(
      {
        entity: control,
        opts: {
          button: InputAction.IA_PRIMARY,
          hoverText: 'Start DJ mixes'
        }
      },
      () => {
        if (!(AudioSource.get(booth).playing ?? false)) playCurrentMix()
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
