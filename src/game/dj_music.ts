import { AudioSource, engine, Entity, InputAction, pointerEventsSystem, Transform } from '@dcl/sdk/ecs'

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

export function setupDJMusic(booth: Entity, playControls: Entity[], house: Entity) {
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
  let isInsideHouse = false
  let stoppedManually = false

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
          stoppedManually = true
          return
        }

        stoppedManually = false
        playCurrentMix()
      }
    )
  }

  const houseTransform = Transform.get(house)
  let elapsed = 0

  engine.addSystem((dt) => {
    elapsed += dt
    if (elapsed < 0.1) return
    elapsed = 0

    const playerTransform = Transform.getOrNull(engine.PlayerEntity)
    const playerPosition = playerTransform?.position
    const housePosition = houseTransform.position
    const houseScale = houseTransform.scale
    // Keep the sound zone just inside the main room's walls and below the roof deck.
    const insideNow = !!playerPosition &&
      Math.abs(playerPosition.x - housePosition.x) <= 6.2 * houseScale.x &&
      Math.abs(playerPosition.z - housePosition.z) <= 5.2 * houseScale.z &&
      playerPosition.y >= housePosition.y - 1 &&
      playerPosition.y <= housePosition.y + 7.2 * houseScale.y

    if (insideNow && !isInsideHouse) {
      isInsideHouse = true
      if (!stoppedManually) playCurrentMix()
    } else if (!insideNow && isInsideHouse) {
      isInsideHouse = false
      stoppedManually = false
      if (AudioSource.get(booth).playing ?? false) {
        AudioSource.stopSound(booth)
        wasPlaying = false
      }
    }

    const isPlaying = AudioSource.get(booth).playing ?? false
    if (wasPlaying && !isPlaying) {
      currentMixIndex = (currentMixIndex + 1) % DJ_MIXES.length
      if (isInsideHouse) playCurrentMix()
      else wasPlaying = false
    } else if (isPlaying) {
      wasPlaying = true
    }
  })
}
