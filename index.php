<?php

use Automatio\AutomatioException;
use Automatio\Client;
use Automatio\Desk;
use Automatio\Markdown;
use Kirby\Cms\App;
use Kirby\Exception\Exception as KirbyException;
use Kirby\Exception\PermissionException;
use Kirby\Toolkit\Str;

require_once __DIR__ . '/lib/automatio/autoload.php';

if (function_exists('automatioResearchAllowed') === false) {
    function automatioResearchAllowed(): bool
    {
        $user = App::instance()->user();
        return $user !== null && $user->role()->permissions()->for('automatio.research', 'use') === true;
    }

    /**
     * Saves a draft through Kirby's own page actions, so the rules, hooks and permissions of the site apply.
     */
    function automatioResearchDraft(string $title, string $html, string $markdown): array
    {
        $kirby = App::instance();
        $id = $kirby->option('automatio.research.parent');
        $parent = $id ? $kirby->page($id) : $kirby->site();
        if ($parent === null) {
            throw new AutomatioException('The page "' . $id . '" from the option automatio.research.parent does not exist.', 400);
        }
        // An answer is text: no HTML and no KirbyTags of its own.
        $text = (string) preg_replace('/(?<!\])\((?=[a-z0-9_-]+:)/i', '&#40;', Markdown::clean($markdown));
        try {
            $page = $parent->createChild([
                'slug' => Str::slug($title) . '-' . date('YmdHis'),
                'template' => $kirby->option('automatio.research.template', 'default'),
                'content' => ['title' => $title, $kirby->option('automatio.research.field', 'text') => $text],
            ]);
        } catch (KirbyException $e) {
            throw new AutomatioException('Kirby did not save the page: ' . $e->getMessage(), 400, '', $e);
        }
        return ['url' => $page->panel()->url(), 'message' => 'Saved as a draft.'];
    }
}

App::plugin('automatio/research', [
    'options' => [
        'key' => null,
        'parent' => null,
        'template' => 'default',
        'field' => 'text',
    ],
    'permissions' => [
        'use' => true,
    ],
    'areas' => [
        'automatio' => fn () => [
            'label' => 'Research',
            'icon' => 'search',
            'menu' => automatioResearchAllowed(),
            'link' => 'automatio',
            'views' => [
                [
                    'pattern' => 'automatio',
                    'action' => function () {
                        if (automatioResearchAllowed() === false) {
                            throw new PermissionException('Your role may not use the research page.');
                        }
                        return [
                            'component' => 'k-automatio-view',
                            'title' => 'Research with Automatio',
                            'props' => ['endpoint' => App::instance()->url('api') . '/automatio/desk'],
                        ];
                    },
                ],
            ],
        ],
    ],
    'api' => [
        'routes' => [
            [
                // Kirby checks the session and the CSRF token of every API call before this action.
                'pattern' => 'automatio/desk',
                'method' => 'POST',
                'action' => function () {
                    if (automatioResearchAllowed() === false) {
                        throw new PermissionException('Your role may not use the research page.');
                    }
                    $kirby = App::instance();
                    $key = (string) (getenv('AUTOMATIO_API_KEY') ?: $kirby->option('automatio.research.key'));
                    if ($key === '') {
                        return ['ok' => false, 'again' => false, 'message' => 'No API key is set. Add the option automatio.research.key to the configuration of the site.'];
                    }
                    $desk = new Desk(new Client($key, null, 'kirby'), $key, $kirby->user()->id(), automatioResearchDraft(...));
                    return $desk->handle($this->requestBody());
                },
            ],
        ],
    ],
]);
