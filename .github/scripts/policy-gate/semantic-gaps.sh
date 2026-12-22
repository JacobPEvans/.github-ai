#!/usr/bin/env bash
# Turn the gaps a semantic review reports, and the proof of each one, into the rubric's verdict.
#
#   semantic-gaps.sh items    The numbered items the proof request checks. Prints nothing when no gap stands.
#   semantic-gaps.sh verdict  The verdict in the shape every rubric uses.
#   semantic-gaps.sh lines    The Markdown lines the description lacks, for complete-description.sh.
#
# A missing change is one item, and so is the description's own sentence about the same thing. The proof reads that
# sentence without the reviewer's opinion of it. A sentence the diff proves wrong is a claim_mismatch. A change that
# the diff proves and that no sentence speaks about is an omitted_behavior. Everything else the review dropped itself.
#
# GAPS_FILE and PROOF_FILE are the two replies; PR_TITLE and PR_BODY the text they judged. An item without an answer
# ends the script with 1, so a cut or partial proof never passes as a clean review.
set -euo pipefail

: "${GAPS_FILE:?GAPS_FILE is required}"
mode="${1:?items, verdict or lines}"
if [ "$mode" = items ]; then proof='{"items":[]}'; else proof="$(cat "${PROOF_FILE:-/dev/null}")"; fi

jq -r --arg mode "$mode" --arg text "${PR_TITLE:-} ${PR_BODY:-}" --argjson proof "${proof:-"{\"items\":[]}"}" '
  def one_line: gsub("\\s+"; " ") | sub("^ "; "") | sub(" $"; "");
  def plain: gsub("[`*]"; "") | one_line | ascii_downcase;
  # A mention, an issue number or a tag in a line must not notify, close or hide anything.
  def inert: gsub("<"; "&lt;") | gsub("(?<sign>[@#])(?=\\w)"; "\(.sign)<!-- -->");
  def finding($check; $rows; words):
    {check: $check, result: (if $rows == [] then "pass" else "fail" end), file: ($rows[0].file // ""), line: 0,
     detail: ($rows | map(words) | join("; "))};
  ($text | plain) as $said
  | reduce (.gaps[] | select(.stands)) as $gap ([];
      ($gap.description_says | plain) as $sentence
      | (($sentence != "") and ($said | contains($sentence))) as $quoted
      | . + (if $gap.check == "omitted_behavior" or ($quoted | not)
             then [{kind: "change", file: $gap.file, text: ($gap.change | one_line)}] else [] end)
      | . + (if $quoted and all(.[]; .kind != "sentence" or (.text | plain) != $sentence)
             then [{kind: "sentence", file: $gap.file, text: ($gap.description_says | one_line)}] else [] end))
  | to_entries | map(.value + {number: (.key + 1)})
  | if $mode == "items" then
      .[] | "\(.number). " + (if .kind == "change" then "change in \(.file): " else "sentence: " end) + .text
    else
      map(.number as $number | . + {proof: ([$proof.items[] | select(.number == $number)] | first // error("item \($number) has no answer"))})
      | map(select(.kind == "sentence" and .proof.verdict == "wrong")) as $wrong
      | map(select(.kind == "change" and .proof.verdict == "unmentioned" and .proof.in_diff)
            | .text = (.proof.line | one_line | if . == "" then error("a proven change has no line") else . end)) as $missing
      | if $mode == "lines" then
          $missing[] | "- `\(.file)`: \(.text | inert)"
        else
          {summary: (if $wrong != [] then "The title or body says something that the diff does not do."
                     elif $missing != [] then "The body leaves out part of the change."
                     else "The title and body match the diff." end),
           findings: [
             finding("claim_mismatch"; $wrong; "\(.file): the text says \"\(.text)\"; \(.proof.reading | one_line)"),
             finding("omitted_behavior"; $missing; "\(.file): \(.text)")]}
        end
    end
' "$GAPS_FILE"
