variable "prefijo" {
  description = "Inicio del nombre de los recursos en AWS"
  type        = string
  default     = "notifications"
}

variable "jar" {
  description = "Ruta al .jar compilado de notifications-lambda"
  type        = string
  default     = "../notifications-lambda/target/notifications-lambda-1.0.0-SNAPSHOT.jar"
}

variable "memoria" {
  description = "Memoria de la función en MB"
  type        = number
  default     = 512

  validation {
    condition     = var.memoria >= 128 && var.memoria <= 1024
    error_message = "La memoria debe estar entre 128 y 1024 MB."
  }
}

variable "timeout" {
  description = "Segundos máximos por invocación"
  type        = number
  default     = 10
}