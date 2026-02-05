<?php
include_once 'headers.php';
include_once 'config.php';

$data = json_decode(file_get_contents("php://input"));

if(!empty($data->email) && !empty($data->password)){
    
    $email = $data->email;
    $password = password_hash($data->password, PASSWORD_DEFAULT);
    $verification_code = md5(uniqid("your_random_string", true));

    // Auto-verify for development purposes since email sending is not configured
    $sql = "INSERT INTO users (email, password_hash, verification_code, is_verified) VALUES (:email, :password, :code, 1)";
    
    try {
        $stmt = $conn->prepare($sql);
        $stmt->bindParam(':email', $email);
        $stmt->bindParam(':password', $password);
        $stmt->bindParam(':code', $verification_code);
        
        if($stmt->execute()){
            // Send email here using mail() or PHPMailer
            // For demo purposes, we return the code
            http_response_code(201);
            echo json_encode(array(
                "message" => "User created. Verify your email.",
                "verification_code" => $verification_code 
            ));
        }
    } catch (PDOException $e) {
        if ($e->errorInfo[1] == 1062) {
             http_response_code(400);
             echo json_encode(array("message" => "Email already exists."));
        } else {
             http_response_code(503);
             echo json_encode(array("message" => "Unable to register user."));
        }
    }
} else {
    http_response_code(400);
    echo json_encode(array("message" => "Incomplete data."));
}
?>