import assert from 'node:assert/strict';
import test from 'node:test';
import { parsePelicanEgg, toCalagopus, toPterodactyl } from '../src/convert.mjs';

const SAMPLE_YAML = `
_comment: 'DO NOT EDIT: FILE GENERATED AUTOMATICALLY BY PANEL'
meta:
  version: PLCN_v3
  update_url: 'https://raw.githubusercontent.com/gsrvtech/gameserver-templates/main/steamcmd-games/eco/pelican-egg-eco.yaml'
exported_at: '2026-12-20T12:00:00+00:00'
name: Eco
author: 'eggs@goover.dev'
uuid: 61490e11-18a7-4ab9-94db-af44efd634a3
description: 'Eco Dedicated Server'
features:
  - steam_disk_space
docker_images:
  'ghcr.io/goover/steamcmd:debian': 'ghcr.io/goover/steamcmd:debian'
file_denylist: []
startup_commands:
  Default: './EcoServer'
config:
  files:
    Configs/Network.eco:
      parser: json
      find:
        GameServerPort: '{{server.allocations.default.port}}'
  startup:
    done: 'Web Server now listening on:'
  logs: {}
  stop: exit
scripts:
  installation:
    script: |
      #!/bin/bash
      echo "hello"
    container: ghcr.io/pelican-eggs/installers:debian
    entrypoint: bash
variables:
  - name: Server Name
    description: Display name
    env_variable: SRV_NAME
    default_value: My Eco Server
    user_viewable: true
    user_editable: true
    rules:
      - required
      - string
      - max:64
`;

test('parsePelicanEgg parses PLCN_v3 YAML and rejects non-egg YAML', () => {
  const egg = parsePelicanEgg(SAMPLE_YAML);
  assert.equal(egg.name, 'Eco');
  assert.equal(egg.meta.version, 'PLCN_v3');
  assert.equal(parsePelicanEgg('foo: bar'), null);
});

test('toPterodactyl converts Pelican egg to PTDL_v2 JSON structure', () => {
  const egg = parsePelicanEgg(SAMPLE_YAML);
  const ptero = toPterodactyl(egg, { updateUrl: 'https://example.com/pterodactyl-egg-eco.json' });

  assert.equal(ptero.meta.version, 'PTDL_v2');
  assert.equal(ptero.meta.update_url, 'https://example.com/pterodactyl-egg-eco.json');
  assert.equal(ptero.startup, './EcoServer');
  assert.equal(typeof ptero.config.files, 'string');
  assert.equal(JSON.parse(ptero.config.files)['Configs/Network.eco'].parser, 'json');
  assert.equal(ptero.variables[0].rules, 'required|string|max:64');
  assert.equal(ptero.variables[0].field_type, 'text');
});

test('toCalagopus converts Pelican egg to native Calagopus JSON structure', () => {
  const egg = parsePelicanEgg(SAMPLE_YAML);
  const cala = toCalagopus(egg, { updateUrl: 'https://example.com/calagopus-egg-eco.json' });

  assert.equal(cala.meta.version, 'CALA_v1');
  assert.equal(cala.uuid, '61490e11-18a7-4ab9-94db-af44efd634a3');
  assert.deepEqual(cala.startup_commands, { Default: './EcoServer' });
  assert.equal(cala.config.files['Configs/Network.eco'].parser, 'json');
  assert.deepEqual(cala.variables[0].rules, ['required', 'string', 'max:64']);
  assert.equal(cala.variables[0].order, 1);
});
