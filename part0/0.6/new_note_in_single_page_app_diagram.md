# 0.6: New note in Single page app

```mermaid
sequenceDiagram
    participant browser
    participant server

    Note right of browser: The form submit handler prevents the default submit, adds the new note to the list and re-renders the notes without reloading the page

    browser->>server: POST https://studies.cs.helsinki.fi/exampleapp/new_note_spa (JSON: { "content": "new note", "date": "2023-1-1" })
    activate server
    server-->>browser: 201 Created
    deactivate server
```
