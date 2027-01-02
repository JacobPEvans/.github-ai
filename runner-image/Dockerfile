# syntax=docker/dockerfile:1
# Runner image for the review, gate and repair jobs. It holds the tools those jobs use, so no job installs them.
FROM ghcr.io/astral-sh/uv:0.14.0@sha256:63f073253f2826c7776cfd6072c08003422c4ada0ed87c7edc734ad2358f2c7f AS uv
FROM docker.io/oven/bun:1.5.0-slim@sha256:87bb0c95059d336a4f0eeb75385e4035a6027e7323ac0d91587c2fa83e44123d AS bun

FROM ghcr.io/home-operations/actions-runner:2.339.1@sha256:134b7ee276b3f4aa1dc2b5284355605110fea03d3517a21d9b14838b1e52a1dc AS base
COPY --from=uv /uv /uvx /usr/local/bin/

# The SDK repository's own uv.lock and .python-version fix every Python package and the interpreter.
FROM base AS openhands
USER root
ADD --checksum=4193e0421bc7cc2de24375888e46ff2985fbf751 https://github.com/OpenHands/software-agent-sdk.git#v1.73.1 /src
RUN UV_PYTHON_INSTALL_DIR=/opt/python UV_PROJECT_ENVIRONMENT=/opt/openhands/venv \
      uv sync --project /src --frozen --no-dev --no-editable --package openhands-tools --compile-bytecode --no-cache \
    && cp /src/examples/03_github_workflows/01_basic_action/agent_script.py /opt/openhands/run_task.py
ADD --checksum=f51ce01c12b7f398f1217b8c3ce6267881ba93af https://github.com/OpenHands/extensions.git#v0.46.0 /opt/openhands/extensions

# Python 3.15 in the layout of GitHub's tool cache, where actions/setup-python looks before it downloads.
FROM base AS python
USER root
ENV UV_PYTHON_INSTALL_DIR=/opt/python
RUN uv python install --no-bin 3.15 \
    && python="$(uv python find --managed-python --resolve-links 3.15)" && home="${python%/bin/*}" \
    && rm "$home/lib/python3.15/EXTERNALLY-MANAGED" \
    && cache="/opt/hostedtoolcache/Python/$("$python" -c 'import platform; print(platform.python_version())')" \
    && mkdir -p "$cache" && ln -s "$home" "$cache/x64" && touch "$cache/x64.complete"

# The actions that the shared workflows pin by commit, under the names the runner looks for before it downloads.
FROM base AS actions
USER root
SHELL ["/bin/bash", "-euo", "pipefail", "-c"]
RUN --mount=type=bind,from=repository,source=.github,target=/src \
    grep -rhoE 'uses: [^ ./]+/[^ @]+@[0-9a-f]{40}' /src | grep -v '/.github/' | sort -u \
      | sed -E 's|uses: ([^/]+)/([^/@]+)[^@]*@(.*)|url = "https://codeload.github.com/\1/\2/tar.gz/\3"\noutput = "/opt/actions/\1_\2/\3.tar.gz"|' \
      | curl --fail --silent --show-error --location --retry 3 --create-dirs --config -

FROM base
LABEL org.opencontainers.image.source=https://github.com/JacobPEvans/.github-ai
USER root
# The weekly rebuild brings Ubuntu's updates between two releases of the base image.
RUN apt-get -qq update && apt-get -qq upgrade -y --no-install-recommends \
    && apt-get -qq install -y --no-install-recommends acl gettext-base && rm -rf /var/lib/apt/lists/* \
    && ln -s /home/runner/externals/node24/bin/node /usr/local/bin/node && ln -s bun /usr/local/bin/bunx
COPY --from=bun /usr/local/bin/bun /usr/local/bin/
COPY --from=openhands /opt /opt
COPY --from=python --chown=runner /opt /opt
COPY --from=actions --chown=runner /opt /opt
ENV AGENT_TOOLSDIRECTORY=/opt/hostedtoolcache ACTIONS_RUNNER_ACTION_ARCHIVE_CACHE=/opt/actions
USER runner
# Start every tool once: an image with a broken tool is not built, so it is never published.
RUN --mount=type=tmpfs,target=/tmp set -eu; export HOME=/tmp PYTHONDONTWRITEBYTECODE=1; \
    uv --version; gh --version; git --version; jq --version; yq --version; envsubst --version; node --version; bunx --version; setfacl --version; \
    /opt/hostedtoolcache/Python/3.15.*/x64/bin/python -m pip --version; \
    for archive in /opt/actions/*/*.tar.gz; do tar -tzf "$archive" >/dev/null; done; \
    /opt/openhands/venv/bin/python /opt/openhands/run_task.py --help; \
    cd /opt/openhands/extensions; test -s skills/iterate/SKILL.md; \
    cd plugins/pr-review/scripts; /opt/openhands/venv/bin/python -c 'import agent_script'
