import { Asset } from "expo-asset";
import { Directory, File, Paths } from "expo-file-system";

export const BELL_SOUND_FILE = "roundkeeper_bell.wav";
export const TEN_SECONDS_SOUND_FILE = "roundkeeper_ten_seconds.wav";

const SOUND_ASSETS: ReadonlyArray<{ fileName: string; moduleId: number }> = [
  {
    fileName: BELL_SOUND_FILE,
    moduleId: require("../../assets/sounds/roundkeeper_bell.wav"),
  },
  {
    fileName: TEN_SECONDS_SOUND_FILE,
    moduleId: require("../../assets/sounds/roundkeeper_ten_seconds.wav"),
  },
];

let installationPromise: Promise<boolean> | null = null;

/**
 * Copia los audios propios a `Library/Sounds` del contenedor de la app para que
 * iOS pueda resolverlos como sonido de una notificación local, incluso en Expo Go.
 * Es idempotente: reutiliza la copia existente si coincide y guarda el resultado
 * en memoria. Ante cualquier fallo devuelve `false` para que la app use el sonido
 * del sistema sin interrumpir la sesión.
 */
export function installNotificationSounds(): Promise<boolean> {
  if (!installationPromise) {
    installationPromise = installSounds().catch((error: unknown) => {
      console.warn(
        "No se pudieron instalar los sonidos propios; se usará el sonido del sistema:",
        error,
      );
      return false;
    });
  }
  return installationPromise;
}

async function installSounds(): Promise<boolean> {
  const soundsDirectory = resolveLibrarySoundsDirectory();
  if (!soundsDirectory.exists) {
    soundsDirectory.create({ intermediates: true, idempotent: true });
  }

  for (const { fileName, moduleId } of SOUND_ASSETS) {
    const asset = Asset.fromModule(moduleId);
    if (!asset.downloaded) {
      await asset.downloadAsync();
    }
    const sourceUri = asset.localUri ?? asset.uri;
    if (!sourceUri.startsWith("file://")) {
      throw new Error(`El audio ${fileName} no está disponible localmente.`);
    }

    const source = new File(sourceUri);
    const destination = new File(soundsDirectory, fileName);
    if (destination.exists && destination.size === source.size) {
      continue;
    }
    await source.copy(destination, { overwrite: true });
    if (!destination.exists) {
      throw new Error(`No se pudo copiar ${fileName} a Library/Sounds.`);
    }
  }

  return SOUND_ASSETS.every(
    ({ fileName }) => new File(soundsDirectory, fileName).exists,
  );
}

function resolveLibrarySoundsDirectory(): Directory {
  const documentUri = Paths.document.uri;
  const segments = documentUri.replace(/\/+$/, "").split("/");
  const documentsIndex = segments.indexOf("Documents");
  // En Expo Go el directorio de documentos está dentro de
  // `Documents/ExponentExperienceData/<experiencia>`; el contenedor de la app
  // (Expo Go) es el padre de `Documents`. En un build nativo también.
  const containerSegments =
    documentsIndex > 0 ? segments.slice(0, documentsIndex) : segments.slice(0, -1);
  const containerUri = containerSegments.join("/");
  if (!containerUri.startsWith("file://")) {
    throw new Error("No se pudo resolver el contenedor de la app.");
  }
  return new Directory(containerUri, "Library", "Sounds");
}
