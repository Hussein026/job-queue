package main
import (
"errors"
"strconv"
"strings"
)
func process(kind, text string) (string, error) {
switch kind {
case "uppercase":
return strings.ToUpper(text), nil
case "reverse":
r := []rune(text)
for i, j := 0, len(r)-1; i < j; i, j = i+1, j-1 {
r[i], r[j] = r[j], r[i]
}
return string(r), nil
case "count":
n := len(strings.Fields(text))
if n == 1 {
return "1 word", nil
}
return strconv.Itoa(n) + " words", nil
case "sum":
total := 0.0
for _, word := range strings.Fields(text) {
number, err := strconv.ParseFloat(word, 64)
if err != nil {
return "", errors.New(word + " is not a number")
}
total += number
}
return strconv.FormatFloat(total, 'f', -1, 64), nil
}
return "", errors.New("unknown job type")
}
