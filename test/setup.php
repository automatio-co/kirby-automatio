<?php

// Makes the two accounts of the test in a fresh Kirby: php test/setup.php <folder>
require $argv[1] . '/kirby/bootstrap.php';

$kirby = new Kirby(['roots' => ['index' => $argv[1]]]);
$kirby->impersonate('kirby');
foreach (['admin' => 'boss@example.com', 'reader' => 'reader@example.com'] as $role => $email) {
    $kirby->users()->create(['email' => $email, 'password' => 'Test-password-1', 'role' => $role, 'name' => ucfirst($role), 'language' => 'en']);
}
echo $kirby->version(), PHP_EOL;
