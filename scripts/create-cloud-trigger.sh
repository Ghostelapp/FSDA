#!/usr/bin/env bash
set -euo pipefail
# Repository resource from Cloud Build Repositories (2nd gen).
repo=${1:?Provide the full Cloud Build repository resource name}
[[ $repo =~ ^projects/fsda-1d673/locations/([a-z0-9-]+)/connections/[A-Za-z0-9_-]+/repositories/[A-Za-z0-9_.-]+$ ]] || exit 2
region=${BASH_REMATCH[1]}
mode=${2:-verify}
case "$mode" in
  verify) ;;
  activate)
    current=$(gcloud builds triggers describe fsda-functions-main --region="$region" --project=fsda-1d673 --format='value(repositoryEventConfig.repository)')
    [[ "$current" == "$repo" ]] || exit 3
    exec gcloud builds triggers update github fsda-functions-main --region="$region" --project=fsda-1d673 --update-substitutions=_DEPLOY=true
    ;;
  *) exit 2 ;;
esac
gcloud builds triggers create github \
  --project=fsda-1d673 --region="$region" \
  --name=fsda-functions-main --repository="$repo" --branch-pattern='^main$' \
  --build-config=cloudbuild.yaml \
  --included-files='functions/**,src/data/**,src/types/**,src/utils/**,firebase.json,cloudbuild.yaml,package.json' \
  --service-account=projects/fsda-1d673/serviceAccounts/fsda-deploy@fsda-1d673.iam.gserviceaccount.com \
  --substitutions=_DEPLOY=false
