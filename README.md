# Automatio for Kirby

Research in the Kirby Panel, for Kirby 5 and 6. The plugin adds a "Research" area where the [Automatio](https://automatio.ai) agent can:

- **Research a question**: it searches the web, opens pages and answers with the sources.
- **Write a draft**: an article about your topic. One click saves it as a draft page.
- **Check a text**: which statements do public sources confirm or contradict?
- **Read a page**: the text of one public page.

It is for editors who research on the web before they write. It needs an API key of an Automatio account; each use spends credits of that account.

![The research area](docs/panel.png)

## Install

Download the [latest release](https://github.com/automatio-co/kirby-automatio/releases/latest) and unpack it as `site/plugins/automatio`, or add it as a submodule:

```bash
git submodule add https://github.com/automatio-co/kirby-automatio.git site/plugins/automatio
```

Tested with Kirby 6.0.4 on PHP 8.3 and 8.4, and Kirby 5.6.4 on PHP 8.2.

## Set up

1. Make an API key at [automatio.ai/integrations](https://automatio.ai/integrations?tab=api-keys). Switch on agent runs for it and give it a credit limit. New accounts start with 1,000 free credits, without a card.
2. Add it to the configuration of the site, or set the environment variable `AUTOMATIO_API_KEY`, which is used first:

```php
// site/config/config.php
return [
    'automatio.research' => [
        'key' => 'aut_...',
        'parent' => 'notes',
        'template' => 'note',
    ],
];
```

3. Open the Panel and choose "Research" in the menu.

| Option | Start value | Meaning |
|---|---|---|
| `key` | none | The Automatio API key. It stays on the server. |
| `parent` | none | The id of the page under which drafts are saved, for example `notes`. Without it, drafts go to the top level. |
| `template` | `default` | The template of a draft |
| `field` | `text` | The field that takes the article: blocks, layout, writer or textarea |

## Who may use it

Every role with access to the Panel, until you switch it off in the blueprint of the role:

```yaml
# site/blueprints/users/editor.yml
permissions:
  automatio.research:
    use: false
```

Saving a draft also follows the permissions for making pages. A person can read only the tasks they started.

## Good to know

- A task takes from ten seconds to several minutes. The browser asks for the result every few seconds, and you can leave the page and come back.
- What you type in the area is sent to automatio.ai, nothing else from your site. See the [privacy policy](https://automatio.ai/privacy). Prices are in the [API documentation](https://automatio.ai/api-docs).
- An AI writes the answers. Check the sources before you publish. HTML and KirbyTags in an answer are saved as text.
- The plugin looks up the type of the field: a blocks or layout field gets real blocks, a writer field formatted text, a textarea Markdown.

MIT licence. Questions: support@automatio.ai
