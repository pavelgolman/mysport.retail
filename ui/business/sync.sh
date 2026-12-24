#!/usr/bin/env bash
set -euo pipefail

rsync -av --delete dist/ mysport@frontend.mysport.global:/var/www/mysport.retail/business/
