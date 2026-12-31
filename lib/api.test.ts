import { describe, expect, it } from 'vitest'
import { AxiosError } from 'axios'
import { getApiErrorMessage, validateNextPath } from './api'

describe('validateNextPath', () => {
  it('accepts same-origin absolute paths', () => {
    expect(validateNextPath('/dashboard')).toBe('/dashboard')
    expect(validateNextPath('/transactions?month=1#top')).toBe(
      '/transactions?month=1#top'
    )
  })

  it('rejects open-redirect attempts and auth pages', () => {
    expect(validateNextPath('//evil.example')).toBeNull()
    expect(validateNextPath('https://evil.example')).toBeNull()
    expect(validateNextPath('/\\evil.example')).toBeNull()
    expect(validateNextPath('dashboard')).toBeNull()
    expect(validateNextPath('/login')).toBeNull()
    expect(validateNextPath(null)).toBeNull()
    expect(validateNextPath('')).toBeNull()
  })
})

describe('getApiErrorMessage', () => {
  it('prefers the API message', () => {
    const error = new AxiosError('Request failed with status code 400')
    error.response = {
      status: 400,
      statusText: 'Bad Request',
      headers: {},
      config: { headers: {} } as AxiosError['config'],
      data: { message: 'Email já cadastrado' },
    } as AxiosError['response']
    expect(getApiErrorMessage(error, 'fallback')).toBe('Email já cadastrado')
  })

  it('falls back for opaque HTTP errors and unknown values', () => {
    const error = new AxiosError('Request failed with status code 500')
    error.response = {
      status: 500,
      statusText: 'Internal Server Error',
      headers: {},
      config: { headers: {} } as AxiosError['config'],
      data: {},
    } as AxiosError['response']
    expect(getApiErrorMessage(error, 'fallback')).toBe('fallback')
    expect(getApiErrorMessage('nope', 'fallback')).toBe('fallback')
    expect(getApiErrorMessage(new Error('boom'), 'fallback')).toBe('boom')
  })
})
