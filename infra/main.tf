terraform {
  required_version = ">= 1.11"

  backend "s3" {
    bucket       = "tfstate-orderflow-226970430339"
    key          = "orderflow/terraform.tfstate"
    region       = "us-east-1"
    use_lockfile = true
  }

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }
}

provider "aws" {
  default_tags {
    tags = local.tags
  }
}

locals {
  nombre = "${var.prefijo}-${terraform.workspace}"
  tags = {
    curso    = "devops-2026"
    proyecto = "orderflow"
    ambiente = terraform.workspace
  }
}

data "aws_caller_identity" "yo" {}

resource "aws_iam_role" "lambda" {
  name = "${local.nombre}-role"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Principal = { Service = "lambda.amazonaws.com" }
      Action    = "sts:AssumeRole"
    }]
  })
}

resource "aws_iam_role_policy_attachment" "logs" {
  role       = aws_iam_role.lambda.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole"
}

# Permiso para que la funcion envie trazas a AWS X-Ray
resource "aws_iam_role_policy_attachment" "xray" {
  role       = aws_iam_role.lambda.name
  policy_arn = "arn:aws:iam::aws:policy/AWSXRayDaemonWriteAccess"
}

resource "aws_lambda_function" "notifications" {
  function_name    = local.nombre
  role             = aws_iam_role.lambda.arn
  runtime          = "java21"
  handler          = "mx.edu.orderflow.notifications.NotificationHandler::handleRequest"
  filename         = var.jar
  source_code_hash = filebase64sha256(var.jar)
  memory_size      = var.memoria
  timeout          = var.timeout

  # X-Ray: cada invocacion genera una traza (Init + Invocation) visible en CloudWatch -> Trace Map
  tracing_config {
    mode = "Active"
  }

  depends_on = [aws_iam_role_policy_attachment.logs, aws_iam_role_policy_attachment.xray]
}
