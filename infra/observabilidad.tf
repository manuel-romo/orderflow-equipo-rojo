# Observabilidad: alarma que avisa por correo cuando la Lambda de notificaciones falla

variable "correos_alerta" {
  description = "Correos que reciben la alerta cuando la Lambda falla"
  type        = list(string)
  default = [
    "robert.teaze236224@potros.itson.edu.mx",
    "manuel.romo253080@potros.itson.edu.mx",
  ]
}

resource "aws_sns_topic" "alertas_lambda" {
  name = "${local.nombre}-alertas"
}

resource "aws_sns_topic_subscription" "correos" {
  for_each = toset(var.correos_alerta)

  topic_arn = aws_sns_topic.alertas_lambda.arn
  protocol  = "email"
  endpoint  = each.value
}

resource "aws_cloudwatch_metric_alarm" "lambda_errores" {
  alarm_name        = "${local.nombre}-errores"
  alarm_description = "La Lambda ${aws_lambda_function.notifications.function_name} fallo (excepcion o timeout)"

  namespace   = "AWS/Lambda"
  metric_name = "Errors"
  dimensions = {
    FunctionName = aws_lambda_function.notifications.function_name
  }

  statistic           = "Sum"
  period              = 60
  evaluation_periods  = 1
  threshold           = 1
  comparison_operator = "GreaterThanOrEqualToThreshold"
  treat_missing_data  = "notBreaching"

  alarm_actions = [aws_sns_topic.alertas_lambda.arn]
  ok_actions    = [aws_sns_topic.alertas_lambda.arn] # avisa tambien cuando vuelve a OK
}

output "sns_topic_arn" {
  value = aws_sns_topic.alertas_lambda.arn
}

output "alarma_lambda" {
  value = aws_cloudwatch_metric_alarm.lambda_errores.alarm_name
}
