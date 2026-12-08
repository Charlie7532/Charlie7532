export class CvBuilderError extends Error {
  public readonly statusCode: number
  public readonly code: string

  constructor(message: string, code: string, statusCode = 400) {
    super(message)
    this.name = 'CvBuilderError'
    this.code = code
    this.statusCode = statusCode
  }
}

export class ValidationError extends CvBuilderError {
  constructor(message: string) {
    super(message, 'VALIDATION_ERROR', 400)
    this.name = 'ValidationError'
  }
}

export class BaseCvNotFoundError extends CvBuilderError {
  constructor(message = 'No base CV found. Please create a CV and mark it as Default, or select a Base CV.') {
    super(message, 'BASE_CV_NOT_FOUND', 404)
    this.name = 'BaseCvNotFoundError'
  }
}

export class JobApplicationNotFoundError extends CvBuilderError {
  constructor(id: string | number) {
    super(`Job application "${id}" was not found.`, 'JOB_APPLICATION_NOT_FOUND', 404)
    this.name = 'JobApplicationNotFoundError'
  }
}

export class JobUrlFetchError extends CvBuilderError {
  constructor(message: string) {
    super(message, 'JOB_URL_FETCH_ERROR', 422)
    this.name = 'JobUrlFetchError'
  }
}

export class AiProviderError extends CvBuilderError {
  constructor(message: string, statusCode = 502) {
    super(message, 'AI_PROVIDER_ERROR', statusCode)
    this.name = 'AiProviderError'
  }
}
