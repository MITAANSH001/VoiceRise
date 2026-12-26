const DATABASE_NAME = 'voicerise-practices'
const STORE_NAME = 'recordings'
const DATABASE_VERSION = 1

function openDatabase() {
  if (!globalThis.indexedDB) {
    return Promise.reject(new Error('Saved recordings are not supported by this browser.'))
  }

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION)
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE_NAME)) {
        request.result.createObjectStore(STORE_NAME, { keyPath: 'id' })
      }
    }
    request.onerror = () => reject(request.error || new Error('Could not open saved recordings.'))
    request.onblocked = () => reject(new Error('Close other VoiCeRise tabs to access saved recordings.'))
    request.onsuccess = () => resolve(request.result)
  })
}

export async function listSavedPractices() {
  const database = await openDatabase()
  try {
    const transaction = database.transaction(STORE_NAME, 'readonly')
    const request = transaction.objectStore(STORE_NAME).getAll()
    const records = await new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error || new Error('Could not read saved recordings.'))
      transaction.onabort = () => reject(transaction.error || new Error('Could not read saved recordings.'))
    })
    return records.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  } finally {
    database.close()
  }
}

export async function storeSavedPractice(record) {
  const database = await openDatabase()
  try {
    const transaction = database.transaction(STORE_NAME, 'readwrite')
    transaction.objectStore(STORE_NAME).put(record)
    await new Promise((resolve, reject) => {
      transaction.oncomplete = resolve
      transaction.onerror = () => reject(transaction.error || new Error('Could not save this recording.'))
      transaction.onabort = () => reject(transaction.error || new Error('Could not save this recording.'))
    })
  } finally {
    database.close()
  }
}
