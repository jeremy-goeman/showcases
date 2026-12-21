<?php

namespace App\Service\DixonColes\Exception;

/**
 * Le microservice ne répond pas (connexion refusée, timeout, DNS, etc.).
 */
class DixonColesUnavailableException extends \RuntimeException
{
}
