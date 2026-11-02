$(document).ready(function() {

    //create msg
    $("#chatForm").on("submit", function(event) {

        event.preventDefault(); //stop refresh

        const message = $("#messageInput").val().trim();

        if (message === "") { //blank msg
            return;
        }

        //date and time stuffies
        const now = new Date();
        const timestamp = now.toLocaleTimeString([], {
            hour: "numeric",
            minute: "2-digit"
        });
        
        //new chat elements
        const messageRow = $("<div>").addClass("message-row sent");
        const messageBubble = $("<div>").addClass("message-bubble");
        const messageText = $("<p>").text(message);
        const messageTime = $("<span>").addClass("msg-timestamp")
        
        //put em together
        messageBubble.append(messageText);
        messageBubble.append(messageTime);
        messageRow.append(messageBubble);

        const chatContainer = $(".chat-messages-scroll");
        chatContainer.append(messageRow);
        
        //change preview sa html
        $(".messages-item.active .messages-preview").text(message);
        $(".messages-item.active .messages-time").text(timestamp);

     
        $("#messageInput").val("");

    });

});
