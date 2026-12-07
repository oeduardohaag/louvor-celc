import { useCallback, useEffect, useState } from 'react'
import { cultosService } from '../services/cultosService.js'
import { apiErrorMessage } from '../services/api.js'

export function useCultos() {
  const [cultos, setCultos] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const refresh = useCallback(async () => {
    setLoading(true)
    setError('')
    try { setCultos(await cultosService.list()) }
    catch (err) { setError(apiErrorMessage(err)) }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { refresh() }, [refresh])
  return { cultos, loading, error, refresh }
}
